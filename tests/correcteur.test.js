// Tests du correcteur hors-ligne.
"use strict";
var path = require("path");
var coeur = path.join(__dirname, "..", "app", "js", "coeur");
var Regles = require(path.join(coeur, "regles.js"));
var Correcteur = require(path.join(coeur, "correcteur.js"));

var IDS = ["age-have", "agree", "since-duree", "dont-3e", "informations", "advices", "explain-me", "make-photo",
  "people-is", "depend-of", "the-most-of", "its-depend", "interesting-in", "do-you-can", "didnt-passe",
  "more-better", "discuss-about", "listen-music", "say-me", "assist-to"];

module.exports = function (test, assert) {
  test("regles : au moins les 20 règles du ticket", function () {
    var ids = Regles.map(function (r) { return r.id; });
    IDS.forEach(function (id) { assert.ok(ids.indexOf(id) !== -1, "règle absente : " + id); });
  });

  test("regles : données pures, motifs valides, ids uniques", function () {
    var json = JSON.stringify(Regles);
    assert.strictEqual(JSON.stringify(JSON.parse(json)), json);
    var vus = {};
    Regles.forEach(function (r) {
      ["motif", "drapeaux", "remplacement", "explication"].forEach(function (c) {
        assert.strictEqual(typeof r[c], "string", r.id + "." + c);
      });
      assert.ok(r.exemples && r.exemples.faux && r.exemples.juste, r.id + " : exemples");
      assert.doesNotThrow(function () { new RegExp(r.motif, r.drapeaux); }, r.id);
      assert.ok(!vus[r.id], "id en double : " + r.id);
      vus[r.id] = true;
    });
  });

  test("correcteur : pour chaque règle, faux -> corrigé, juste -> rien", function () {
    Regles.forEach(function (r) {
      var f = Correcteur.corriger(r.exemples.faux, Regles);
      assert.ok(f.some(function (c) { return c.regle === r.id; }), r.id + " ne détecte pas : " + r.exemples.faux);
      var j = Correcteur.corriger(r.exemples.juste, Regles);
      assert.deepStrictEqual(j, [], r.id + " : faux positif sur « " + r.exemples.juste + " » : " + JSON.stringify(j));
    });
  });

  test("correcteur : phrases correctes -> aucune correction", function () {
    ["I have two brothers", "I've lived here since 2019", "I agree with you", "It depends on the weather",
      "Can you help me?", "I didn't go out", "Most people are nice"].forEach(function (p) {
      assert.deepStrictEqual(Correcteur.corriger(p, Regles), [], p);
    });
  });

  test("correcteur : deux fautes, ordre et phrase corrigée", function () {
    var r = Correcteur.corrigerPhrase("I have 20 years and I am agree", Regles);
    assert.deepStrictEqual(r.corrections.map(function (c) { return c.regle; }), ["age-have", "agree"]);
    assert.strictEqual(r.phraseCorrigee, "I am 20 and I agree");
    assert.strictEqual(r.corrections[0].original, "I have 20 years");
    assert.strictEqual(r.corrections[0].corrige, "I am 20");
  });

  test("correcteur : majuscule du début conservée", function () {
    assert.strictEqual(Correcteur.corrigerPhrase("Explain me this", Regles).phraseCorrigee, "Explain to me this");
  });

  test("correcteur : didn't + passé garde le bon verbe", function () {
    assert.strictEqual(Correcteur.corrigerPhrase("I didn't saw him", Regles).phraseCorrigee, "I didn't see him");
  });

  test("correcteur : une seule correction par règle, texte vide ou sans faute", function () {
    var r = Correcteur.corrigerPhrase("informations and more informations", Regles);
    assert.strictEqual(r.corrections.length, 1);
    assert.strictEqual(r.phraseCorrigee, "information and more information");
    assert.deepStrictEqual(Correcteur.corriger("", Regles), []);
    assert.strictEqual(Correcteur.corrigerPhrase("", Regles).phraseCorrigee, "");
    assert.strictEqual(Correcteur.corrigerPhrase("Hello there", Regles).phraseCorrigee, "Hello there");
  });
};
