// Tests de la progression : historique, série de jours, erreurs fréquentes, totaux.
"use strict";
var path = require("path");
var Progression = require(path.join(__dirname, "..", "app", "js", "coeur", "progression.js"));
var Stockage = require(path.join(__dirname, "..", "app", "js", "coeur", "stockage.js"));

function fauxBackend() {
  var m = new Map();
  return {
    getItem: function (k) { return m.has(k) ? m.get(k) : null; },
    setItem: function (k, v) { m.set(k, String(v)); },
    removeItem: function (k) { m.delete(k); }
  };
}

// Horloge réglable : h.t est un Date (heure locale).
function monter() {
  var h = { t: new Date(2026, 0, 5, 12, 0) }; // lundi 5 janvier 2026
  var backend = fauxBackend();
  var p = Progression.creer(Stockage.creer(backend), function () { return h.t; });
  return { h: h, p: p, backend: backend };
}

function seance(extra) {
  var s = { scenarioId: "sc-test", mode: "hors-ligne", repliques: 3, mots: 10, corrections: [], motsARetravailler: [], dureeSecondes: 60 };
  Object.keys(extra || {}).forEach(function (k) { s[k] = extra[k]; });
  return s;
}

function jour(h, d, heure, minute) { h.t = new Date(2026, 0, d, heure === undefined ? 12 : heure, minute || 0); }

module.exports = function (test, assert) {
  test("progression : enregistrement, relecture et tri récent -> ancien", function () {
    var m = monter();
    jour(m.h, 5);
    var a = m.p.enregistrerSeance(seance({ scenarioId: "a" }));
    jour(m.h, 6);
    var b = m.p.enregistrerSeance(seance({ scenarioId: "b" }));
    assert.ok(a.id && b.id && a.id !== b.id);
    assert.strictEqual(a.date, new Date(2026, 0, 5, 12, 0).toISOString());
    var liste = m.p.seances();
    assert.deepStrictEqual(liste, [b, a]);
    assert.strictEqual(liste[0].scenarioId, "b");
    assert.strictEqual(liste[1].mots, 10);
  });

  test("progression : 205 séances -> 200 gardées, les plus récentes", function () {
    var m = monter();
    for (var i = 0; i < 205; i++) {
      m.h.t = new Date(2026, 0, 1, 0, i);
      m.p.enregistrerSeance(seance({ repliques: i }));
    }
    var l = m.p.seances();
    assert.strictEqual(l.length, 200);
    assert.strictEqual(l[0].repliques, 204);
    assert.strictEqual(l[199].repliques, 5);
  });

  function troisJours() {
    var m = monter();
    [5, 6, 7].forEach(function (d) { jour(m.h, d); m.p.enregistrerSeance(seance()); });
    return m;
  }

  test("progression : serie() lun-mar-mer, aujourd'hui mercredi -> 3", function () {
    var m = troisJours(); jour(m.h, 7, 20);
    assert.strictEqual(m.p.serie(), 3);
  });
  test("progression : serie() aujourd'hui jeudi -> 3 (la série finit hier)", function () {
    var m = troisJours(); jour(m.h, 8);
    assert.strictEqual(m.p.serie(), 3);
  });
  test("progression : serie() aujourd'hui vendredi -> 0", function () {
    var m = troisJours(); jour(m.h, 9);
    assert.strictEqual(m.p.serie(), 0);
  });
  test("progression : serie() deux séances le même jour comptent pour un", function () {
    var m = monter();
    jour(m.h, 7, 9); m.p.enregistrerSeance(seance());
    jour(m.h, 7, 18); m.p.enregistrerSeance(seance());
    assert.strictEqual(m.p.serie(), 1);
  });
  test("progression : serie() un trou mardi -> 1 si aujourd'hui = mercredi", function () {
    var m = monter();
    jour(m.h, 5); m.p.enregistrerSeance(seance());
    jour(m.h, 7); m.p.enregistrerSeance(seance());
    assert.strictEqual(m.p.serie(), 1);
  });
  test("progression : serie() sans séance -> 0", function () {
    assert.strictEqual(monter().p.serie(), 0);
  });
  test("progression : serie() à cheval sur minuit (heure locale) -> 2", function () {
    var m = monter();
    jour(m.h, 5, 23, 50); m.p.enregistrerSeance(seance());
    jour(m.h, 6, 0, 10); m.p.enregistrerSeance(seance());
    assert.strictEqual(m.p.serie(), 2);
  });

  function corr(regle, original, corrige) {
    var c = { original: original, corrige: corrige, explication: "expl" };
    if (regle) c.regle = regle;
    return c;
  }

  test("progression : erreursFrequentes trie par fréquence", function () {
    var m = monter();
    jour(m.h, 5);
    m.p.enregistrerSeance(seance({ corrections: [corr("age", "I have 20 years", "I am 20 years old"), corr("a", "x", "y")] }));
    m.p.enregistrerSeance(seance({ corrections: [corr("age", "I have 30 years", "I am 30 years old"), corr("a", "x", "y"), corr("b", "u", "v")] }));
    m.p.enregistrerSeance(seance({ corrections: [corr("age", "I have 5 years", "I am 5 years old")] }));
    var e = m.p.erreursFrequentes();
    assert.deepStrictEqual(e.map(function (x) { return [x.cle, x.fois]; }), [["age", 3], ["a", 2], ["b", 1]]);
    assert.strictEqual(e[0].corrige, "I am 5 years old"); // la plus récente
    assert.strictEqual(m.p.erreursFrequentes(1).length, 1);
  });
  test("progression : erreursFrequentes ignore ce qui a plus de 30 jours", function () {
    var m = monter();
    m.h.t = new Date(2026, 0, 1, 12, 0);
    m.p.enregistrerSeance(seance({ corrections: [corr("vieux", "a", "b")] }));
    m.h.t = new Date(2026, 0, 20, 12, 0);
    m.p.enregistrerSeance(seance({ corrections: [corr("recent", "c", "d")] }));
    m.h.t = new Date(2026, 1, 1, 13, 0); // 31 jours + 1 h après le 1er janvier
    assert.deepStrictEqual(m.p.erreursFrequentes().map(function (x) { return x.cle; }), ["recent"]);
  });
  test("progression : erreursFrequentes regroupe sans regle par corrige (minuscules)", function () {
    var m = monter();
    jour(m.h, 5);
    m.p.enregistrerSeance(seance({ corrections: [corr(null, "I go yesterday", "I went yesterday")] }));
    m.p.enregistrerSeance(seance({ corrections: [corr(null, "I goed yesterday", "I Went Yesterday")] }));
    var e = m.p.erreursFrequentes();
    assert.strictEqual(e.length, 1);
    assert.strictEqual(e[0].cle, "i went yesterday");
    assert.strictEqual(e[0].fois, 2);
  });

  function avecStockage(brut) {
    var m = monter();
    m.backend.setItem("parle.seances", brut);
    return m;
  }
  var VIDE = { seances: 0, mots: 0, minutes: 0 };

  test("progression : [null] et valeur non-tableau sont ignorés", function () {
    ["[null]", '"abc"'].forEach(function (brut) {
      var m = avecStockage(brut);
      assert.strictEqual(m.p.serie(), 0);
      assert.deepStrictEqual(m.p.totaux(), VIDE);
      assert.deepStrictEqual(m.p.seances(), []);
      assert.deepStrictEqual(m.p.erreursFrequentes(), []);
    });
  });

  test("progression : liste mélangée, seule la séance valide compte", function () {
    var valide = { date: "2026-01-05T10:00:00.000Z", mots: 7, dureeSecondes: 120,
      corrections: [null, "x", { regle: "r1", original: "a", corrige: "b" }] };
    var m = avecStockage(JSON.stringify([null, "abc", 5, [], {}, { date: "x" }, { date: 12345 }, valide]));
    assert.strictEqual(m.p.serie(), 1);
    assert.deepStrictEqual(m.p.totaux(), { seances: 1, mots: 7, minutes: 2 });
    assert.strictEqual(m.p.seances().length, 1);
    var e = m.p.erreursFrequentes();
    assert.strictEqual(e.length, 1);
    assert.strictEqual(e[0].cle, "r1");
    assert.strictEqual(e[0].fois, 1);
  });

  test("progression : corrections non-tableau -> aucune correction", function () {
    var m = avecStockage(JSON.stringify([{ date: "2026-01-05T10:00:00.000Z", corrections: "x" }]));
    assert.deepStrictEqual(m.p.erreursFrequentes(), []);
    assert.strictEqual(m.p.totaux().seances, 1);
  });

  test("progression : les entrées invalides disparaissent à l'écriture", function () {
    var m = avecStockage(JSON.stringify([null, { date: "2026-01-04T10:00:00.000Z" }]));
    m.p.enregistrerSeance({ mots: 3 });
    var l = JSON.parse(m.backend.getItem("parle.seances"));
    assert.strictEqual(l.length, 2);
    assert.ok(l.every(function (s) { return s && typeof s.date === "string"; }));
    assert.strictEqual(m.p.serie(), 2);
  });

  test("progression : totaux() et effacerTout()", function () {
    var m = monter();
    jour(m.h, 5);
    m.p.enregistrerSeance(seance({ mots: 10, dureeSecondes: 100 }));
    m.p.enregistrerSeance(seance({ mots: 5, dureeSecondes: 50 }));
    assert.deepStrictEqual(m.p.totaux(), { seances: 2, mots: 15, minutes: 2 });
    m.p.effacerTout();
    assert.deepStrictEqual(m.p.seances(), []);
    assert.deepStrictEqual(m.p.totaux(), { seances: 0, mots: 0, minutes: 0 });
    assert.strictEqual(m.p.serie(), 0);
    assert.strictEqual(m.backend.getItem("parle.seances"), null);
  });
};
