// Génère les icônes PNG de l'app (Node pur, zlib). Usage : node outils/icones.js
"use strict";
var fs = require("fs");
var path = require("path");
var zlib = require("zlib");

var DOSSIER = path.resolve(__dirname, "..", "app", "icones");

var TABLE_CRC = (function () {
  var t = [];
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  var c = 0xffffffff;
  for (var i = 0; i < buf.length; i++) c = TABLE_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bloc(type, data) {
  var len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  var corps = Buffer.concat([Buffer.from(type, "ascii"), data]);
  var crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corps), 0);
  return Buffer.concat([len, corps, crc]);
}

function encoderPng(taille, pixels) {
  var ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(taille, 0);
  ihdr.writeUInt32BE(taille, 4);
  ihdr[8] = 8; // profondeur
  ihdr[9] = 6; // RGBA
  var brut = Buffer.alloc((taille * 4 + 1) * taille);
  for (var y = 0; y < taille; y++) {
    brut[y * (taille * 4 + 1)] = 0; // filtre : aucun
    pixels.copy(brut, y * (taille * 4 + 1) + 1, y * taille * 4, (y + 1) * taille * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloc("IHDR", ihdr),
    bloc("IDAT", zlib.deflateSync(brut, { level: 9 })),
    bloc("IEND", Buffer.alloc(0))
  ]);
}

var COULEUR = [37, 99, 235]; // bleu
var BLANC = [255, 255, 255];

// Dessin dans un repère 0..1. Renvoie la couleur du point ou null (transparent).
function couleurAu(u, v, plein, echelle) {
  // echelle : taille du dessin par rapport à l'image (1 = tout, 0.8 = 80 % centraux)
  var x = (u - 0.5) / echelle + 0.5;
  var y = (v - 0.5) / echelle + 0.5;
  var dx = x - 0.5, dy = y - 0.5;
  var dansDisque = dx * dx + dy * dy <= 0.5 * 0.5;
  if (!plein && !dansDisque) return null;
  if (plein && (x < 0 || x > 1 || y < 0 || y > 1)) return COULEUR;
  if (!dansDisque) return plein ? COULEUR : null;
  // bulle : rectangle arrondi
  var bx0 = 0.24, bx1 = 0.76, by0 = 0.28, by1 = 0.62, r = 0.09;
  var cx = Math.max(bx0 + r, Math.min(x, bx1 - r));
  var cy = Math.max(by0 + r, Math.min(y, by1 - r));
  var dansBulle = (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
  // queue : triangle sous la bulle, à gauche
  var dansQueue = false;
  if (y >= by1 - 0.02 && y <= 0.75) {
    var t = (y - (by1 - 0.02)) / (0.75 - (by1 - 0.02));
    var gauche = 0.32, droite = 0.46 - t * 0.14;
    dansQueue = x >= gauche + t * 0.0 && x <= droite && x >= 0.32;
  }
  return dansBulle || dansQueue ? BLANC : COULEUR;
}

function dessiner(taille, plein, echelle) {
  var pixels = Buffer.alloc(taille * taille * 4);
  var SS = 3; // sur-échantillonnage pour lisser les bords
  for (var py = 0; py < taille; py++) {
    for (var px = 0; px < taille; px++) {
      var r = 0, g = 0, b = 0, a = 0;
      for (var sy = 0; sy < SS; sy++) {
        for (var sx = 0; sx < SS; sx++) {
          var c = couleurAu((px + (sx + 0.5) / SS) / taille, (py + (sy + 0.5) / SS) / taille, plein, echelle);
          if (c) { r += c[0]; g += c[1]; b += c[2]; a += 1; }
        }
      }
      var o = (py * taille + px) * 4;
      if (a > 0) {
        pixels[o] = Math.round(r / a);
        pixels[o + 1] = Math.round(g / a);
        pixels[o + 2] = Math.round(b / a);
        pixels[o + 3] = Math.round((255 * a) / (SS * SS));
      }
    }
  }
  return encoderPng(taille, pixels);
}

function generer() {
  fs.mkdirSync(DOSSIER, { recursive: true });
  // "any" : disque sur fond transparent ; "maskable" : fond plein, dessin dans les 80 % centraux.
  fs.writeFileSync(path.join(DOSSIER, "icone-192.png"), dessiner(192, false, 1));
  fs.writeFileSync(path.join(DOSSIER, "icone-512.png"), dessiner(512, false, 1));
  fs.writeFileSync(path.join(DOSSIER, "icone-maskable-512.png"), dessiner(512, true, 0.8));
}

module.exports = { generer: generer };

if (require.main === module) {
  generer();
  console.log("Icônes écrites dans " + DOSSIER);
}
