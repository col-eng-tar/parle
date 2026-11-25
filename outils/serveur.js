// Serveur statique minimal : sert le dossier app/ sur http://localhost:8080
// (PORT=9000 node outils/serveur.js pour changer le port).
"use strict";
var http = require("http");
var fs = require("fs");
var path = require("path");

var RACINE = path.resolve(__dirname, "..", "app");

var MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function repondre(res, code, texte) {
  res.writeHead(code, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(texte);
}

function creerServeur() {
  return http.createServer(function (req, res) {
    var chemin;
    try {
      chemin = decodeURIComponent(req.url.split("?")[0].split("#")[0]);
    } catch (e) {
      return repondre(res, 400, "Requête invalide");
    }
    if (chemin.indexOf("\0") !== -1) return repondre(res, 400, "Requête invalide");
    // Le chemin brut est examiné avant normalisation : tout ".." est refusé.
    if (chemin.split(/[\\/]/).indexOf("..") !== -1) return repondre(res, 403, "Interdit");
    if (chemin === "/" || chemin === "") chemin = "/index.html";

    var fichier = path.resolve(RACINE, "." + chemin);
    if (fichier !== RACINE && fichier.indexOf(RACINE + path.sep) !== 0) {
      return repondre(res, 403, "Interdit");
    }
    fs.stat(fichier, function (err, st) {
      if (err || !st.isFile()) return repondre(res, 404, "Introuvable");
      var type = MIME[path.extname(fichier).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" });
      fs.createReadStream(fichier).pipe(res);
    });
  });
}

module.exports = { creerServeur: creerServeur, RACINE: RACINE };

if (require.main === module) {
  var port = parseInt(process.env.PORT, 10) || 8080;
  creerServeur().listen(port, function () {
    console.log("Parle sur http://localhost:" + port);
  });
}
