// Tests du socle PWA : stockage, manifest, icônes, service worker, index.html, serveur.
"use strict";
var fs = require("fs");
var path = require("path");
var http = require("http");

var racine = path.join(__dirname, "..");
var app = path.join(racine, "app");
var Stockage = require(path.join(app, "js", "coeur", "stockage.js"));
var serveur = require(path.join(racine, "outils", "serveur.js"));

function fauxBackend() {
  var m = new Map();
  return {
    m: m,
    getItem: function (k) { return m.has(k) ? m.get(k) : null; },
    setItem: function (k, v) { m.set(k, String(v)); },
    removeItem: function (k) { m.delete(k); }
  };
}

function jsExistants(dossier, acc) {
  acc = acc || [];
  fs.readdirSync(dossier, { withFileTypes: true }).forEach(function (e) {
    var p = path.join(dossier, e.name);
    if (e.isDirectory()) jsExistants(p, acc); else if (/\.js$/.test(e.name)) acc.push(p);
  });
  return acc;
}

function dimensionsPng(fichier) {
  var b = fs.readFileSync(fichier);
  var signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!b.slice(0, 8).equals(signature)) throw new Error("signature PNG invalide : " + fichier);
  if (b.toString("ascii", 12, 16) !== "IHDR") throw new Error("IHDR absent : " + fichier);
  return { l: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function requete(port, chemin) {
  return new Promise(function (resolve, reject) {
    // "path" brut : http.request n'efface pas les "/../"
    var r = http.request({ host: "127.0.0.1", port: port, path: chemin, method: "GET" }, function (res) {
      res.resume();
      res.on("end", function () { resolve({ code: res.statusCode, type: res.headers["content-type"] || "" }); });
    });
    r.on("error", reject);
    r.end();
  });
}

module.exports = function (test, assert) {
  // --- Stockage ---
  test("Stockage : écrire puis lire", function () {
    var s = Stockage.creer(fauxBackend());
    assert.strictEqual(s.ecrire("a", { x: [1, 2] }), true);
    assert.deepStrictEqual(s.lire("a", null), { x: [1, 2] });
  });
  test("Stockage : valeur par défaut si la clé est absente", function () {
    var s = Stockage.creer(fauxBackend());
    assert.strictEqual(s.lire("absent", 42), 42);
  });
  test("Stockage : valeur par défaut si le JSON est corrompu", function () {
    var b = fauxBackend();
    b.setItem("parle.casse", "{pas du json");
    assert.strictEqual(Stockage.creer(b).lire("casse", "defaut"), "defaut");
  });
  test("Stockage : ecrire renvoie false si setItem lève une erreur", function () {
    var b = fauxBackend();
    b.setItem = function () { throw new Error("plein"); };
    assert.strictEqual(Stockage.creer(b).ecrire("a", 1), false);
  });
  test("Stockage : les clés réelles commencent par parle.", function () {
    var b = fauxBackend();
    var s = Stockage.creer(b);
    s.ecrire("niveau", "B1");
    assert.deepStrictEqual(Array.from(b.m.keys()), ["parle.niveau"]);
    s.effacer("niveau");
    assert.strictEqual(b.m.size, 0);
  });

  // --- Manifest et icônes ---
  var manifest = JSON.parse(fs.readFileSync(path.join(app, "manifest.webmanifest"), "utf8"));
  test("manifest : champs principaux", function () {
    assert.strictEqual(manifest.display, "standalone");
    assert.strictEqual(manifest.start_url, "./");
    assert.strictEqual(manifest.scope, "./");
    assert.strictEqual(manifest.lang, "fr");
    assert.strictEqual(manifest.short_name, "Parle");
    assert.ok(manifest.name && manifest.background_color && manifest.theme_color);
  });
  test("manifest : icônes relatives, existantes, aux bonnes dimensions, dont une maskable", function () {
    assert.ok(manifest.icons.some(function (i) { return i.purpose === "maskable"; }), "icône maskable manquante");
    assert.ok(manifest.icons.some(function (i) { return i.sizes === "192x192" && i.purpose === "any"; }));
    manifest.icons.forEach(function (i) {
      assert.ok(i.src.charAt(0) !== "/", "chemin absolu : " + i.src);
      var f = path.join(app, i.src);
      assert.ok(fs.existsSync(f), "icône absente : " + i.src);
      var d = dimensionsPng(f);
      assert.strictEqual(d.l + "x" + d.h, i.sizes, "dimensions de " + i.src);
    });
  });

  // --- Service worker ---
  test("sw.js : chaque entrée de COQUILLE existe dans app/", function () {
    var texte = fs.readFileSync(path.join(app, "sw.js"), "utf8");
    var m = /COQUILLE\s*=\s*(\[[\s\S]*?\])\s*;/.exec(texte);
    assert.ok(m, "COQUILLE introuvable");
    var liste = JSON.parse(m[1]);
    assert.ok(liste.length > 0);
    liste.forEach(function (e) {
      assert.ok(e.charAt(0) !== "/", "chemin absolu : " + e);
      assert.ok(fs.existsSync(path.join(app, e)), "absent : " + e);
    });
    jsExistants(path.join(app, "js")).forEach(function (f) {
      var rel = path.relative(app, f).split(path.sep).join("/");
      assert.ok(liste.indexOf(rel) !== -1, "js absent de COQUILLE : " + rel);
    });
    assert.ok(/parle-v1/.test(texte));
  });

  // --- index.html ---
  test("index.html : 4 écrans et chargement de chaque js", function () {
    var html = fs.readFileSync(path.join(app, "index.html"), "utf8");
    ["ecran-accueil", "ecran-conversation", "ecran-bilan", "ecran-reglages", "liste-scenarios"].forEach(function (id) {
      assert.ok(html.indexOf('id="' + id + '"') !== -1, id);
    });
    assert.ok(/lang="fr"/.test(html));
    jsExistants(path.join(app, "js")).forEach(function (f) {
      var rel = path.relative(app, f).split(path.sep).join("/");
      assert.ok(html.indexOf('src="' + rel + '"') !== -1, "non chargé : " + rel);
    });
    assert.ok(html.indexOf("js/coeur/") < html.indexOf("js/ui/"), "coeur avant ui");
  });

  // --- Serveur ---
  test("serveur : 200, 404 et 403", async function () {
    var srv = serveur.creerServeur();
    await new Promise(function (r) { srv.listen(0, "127.0.0.1", r); });
    var port = srv.address().port;
    try {
      var r = await requete(port, "/");
      assert.strictEqual(r.code, 200);
      assert.ok(/^text\/html/.test(r.type), r.type);
      r = await requete(port, "/manifest.webmanifest");
      assert.strictEqual(r.code, 200);
      assert.ok(/^application\/manifest\+json/.test(r.type), r.type);
      assert.strictEqual((await requete(port, "/absent.js")).code, 404);
      assert.strictEqual((await requete(port, "/../CLAUDE.md")).code, 403);
      assert.strictEqual((await requete(port, "/%2e%2e/CLAUDE.md")).code, 403);
    } finally {
      await new Promise(function (r) { srv.close(r); });
    }
  });
};
