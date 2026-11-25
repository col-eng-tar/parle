// Tests du service worker (app/sw.js) dans un contexte vm avec de faux self, caches et fetch.
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var SW = fs.readFileSync(path.join(__dirname, "..", "app", "sw.js"), "utf8");
var ORIGINE = "https://exemple.test";

function cle(req) { return typeof req === "string" ? req : req.url; }

// Charge sw.js ; `reseau(req)` renvoie une promesse (réponse ou rejet).
function charger(reseau) {
  var stocks = new Map(); // nom de cache -> Map(url -> réponse)
  var ecouteurs = {};
  var appels = { addAll: [], open: [], skipWaiting: 0, claim: 0 };
  function ouvrir(nom) {
    if (!stocks.has(nom)) stocks.set(nom, new Map());
    var m = stocks.get(nom);
    return {
      addAll: function (liste) { appels.addAll.push({ nom: nom, liste: liste }); return Promise.resolve(); },
      put: function (req, rep) { m.set(cle(req), rep); return Promise.resolve(); },
      match: function (req) { return Promise.resolve(m.get(cle(req))); }
    };
  }
  var caches = {
    open: function (nom) { appels.open.push(nom); return Promise.resolve(ouvrir(nom)); },
    keys: function () { return Promise.resolve(Array.from(stocks.keys())); },
    delete: function (nom) { return Promise.resolve(stocks.delete(nom)); },
    match: function (req) {
      for (var m of stocks.values()) if (m.has(cle(req))) return Promise.resolve(m.get(cle(req)));
      return Promise.resolve(undefined);
    }
  };
  var self = {
    addEventListener: function (type, fn) { ecouteurs[type] = fn; },
    location: { origin: ORIGINE },
    skipWaiting: function () { appels.skipWaiting++; return Promise.resolve(); },
    clients: { claim: function () { appels.claim++; return Promise.resolve(); } }
  };
  var ctx = vm.createContext({ self: self, caches: caches, fetch: reseau, URL: URL, Promise: Promise });
  vm.runInContext(SW, ctx);
  return { ecouteurs: ecouteurs, stocks: stocks, appels: appels, ctx: ctx, ouvrir: ouvrir };
}

function reponse(texte) {
  return { ok: true, texte: texte, clone: function () { return this; } };
}

// Déclenche un événement `fetch` ; renvoie { repondu, promesse }.
function lancerFetch(sw, url, mode) {
  var r = { repondu: false, promesse: null };
  var event = {
    request: { method: "GET", url: url, mode: mode || "same-origin" },
    respondWith: function (p) { r.repondu = true; r.promesse = Promise.resolve(p); }
  };
  sw.ecouteurs.fetch(event);
  return r;
}

function pause() { return new Promise(function (res) { setImmediate(res); }); }

module.exports = function (test, assert) {
  var URL_REGLES = ORIGINE + "/js/coeur/regles.js";

  test("sw : en ligne, la nouvelle version est servie puis mise en cache", async function () {
    var sw = charger(function () { return Promise.resolve(reponse("NOUVELLE")); });
    sw.ouvrir("parle-v1").put(URL_REGLES, reponse("ANCIENNE"));
    var r = lancerFetch(sw, URL_REGLES);
    assert.ok(r.repondu);
    assert.strictEqual((await r.promesse).texte, "NOUVELLE");
    await pause();
    assert.strictEqual(sw.stocks.get("parle-v1").get(URL_REGLES).texte, "NOUVELLE");
  });

  test("sw : hors-ligne, la réponse vient du cache", async function () {
    var sw = charger(function () { return Promise.reject(new Error("réseau coupé")); });
    sw.ouvrir("parle-v1").put(URL_REGLES, reponse("EN CACHE"));
    var r = lancerFetch(sw, URL_REGLES);
    assert.strictEqual((await r.promesse).texte, "EN CACHE");
  });

  test("sw : navigation hors-ligne vers une page absente -> index.html", async function () {
    var sw = charger(function () { return Promise.reject(new Error("réseau coupé")); });
    sw.ouvrir("parle-v1").put("index.html", reponse("ACCUEIL"));
    var r = lancerFetch(sw, ORIGINE + "/page-inconnue", "navigate");
    assert.strictEqual((await r.promesse).texte, "ACCUEIL");
  });

  test("sw : autre origine -> pas de respondWith", function () {
    var sw = charger(function () { return Promise.resolve(reponse("X")); });
    var r = lancerFetch(sw, "https://autre.test/js/x.js");
    assert.strictEqual(r.repondu, false);
  });

  test("sw : activate supprime parle-ancien, garde parle-v1 et les caches étrangers", async function () {
    var sw = charger(function () { return Promise.resolve(reponse("X")); });
    sw.ouvrir("parle-ancien"); sw.ouvrir("parle-v1"); sw.ouvrir("autre-cache");
    var attente;
    sw.ecouteurs.activate({ waitUntil: function (p) { attente = p; } });
    await attente;
    assert.deepStrictEqual(Array.from(sw.stocks.keys()).sort(), ["autre-cache", "parle-v1"]);
    assert.strictEqual(sw.appels.claim, 1);
  });

  test("sw : install met la coquille dans parle-v1 puis skipWaiting", async function () {
    var sw = charger(function () { return Promise.resolve(reponse("X")); });
    var attente;
    sw.ecouteurs.install({ waitUntil: function (p) { attente = p; } });
    await attente;
    assert.strictEqual(sw.appels.addAll.length, 1);
    assert.strictEqual(sw.appels.addAll[0].nom, "parle-v1");
    var coquille = vm.runInContext("COQUILLE", sw.ctx);
    assert.strictEqual(JSON.stringify(sw.appels.addAll[0].liste), JSON.stringify(coquille));
    assert.ok(coquille.indexOf("js/coeur/regles.js") !== -1);
    assert.strictEqual(sw.appels.skipWaiting, 1);
  });
};
