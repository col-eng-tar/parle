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
    assert.strictEqual(Correcteur.corrigerPhrase("Explain me this", Regles).phraseCorrigee, "Explain this to me");
  });

  test("correcteur : phrases correctes courantes -> 0 correction (v2)", function () {
    ["Does it depend on the weather?", "Does it depend on me?", "Will it depend on the price?",
      "It doesn't depend on me", "Can it depend on the time?", "I want it to depend on you",
      "I have 5 years of experience", "I have 5 years in this company", "I have three years left",
      "I have 3 years left", "I have two years to finish my degree",
      "Can you explain this to me?", "Explain it to me, please", "Can you explain to me how it works?",
      "I took a photo", "I want to make a drawing", "Let's make a cake", "I make a picture of my cat"].forEach(function (p) {
      assert.deepStrictEqual(Correcteur.corriger(p, Regles), [], p);
    });
  });

  test("correcteur v2 : sorties attendues et règle déclenchée", function () {
    [
      ["It's depend", "It depends", "its-depend"],
      ["it depend on you", "it depends on you", "its-depend"],
      ["Do you think it depend on me?", "Do you think it depends on me?", "its-depend"],
      ["Explain me this", "Explain this to me", "explain-me"],
      ["Can you explain me this, please?", "Can you explain this to me, please?", "explain-me"],
      ["Explain me it", "Explain it to me", "explain-me"],
      ["Explain me how it works", "Explain to me how it works", "explain-me-groupe"],
      ["Explain me this problem", "Explain to me this problem", "explain-me-groupe"],
      ["I have 20 years", "I am 20", "age-have"],
      ["I have 20 years old", "I am 20", "age-have"],
      ["I have 20 years.", "I am 20.", "age-have"],
      ["I have 20 years and I am agree", "I am 20 and I agree", "age-have"],
      ["I want to make a photo", "I want to take a photo", "make-photo"],
      ["She made some photos", "She took some photos", "make-photo"],
      ["Let's make a selfie", "Let's take a selfie", "make-photo"],
      ["I made a picture with my phone", "I took a picture with my phone", "make-photo"]
    ].forEach(function (c) {
      var r = Correcteur.corrigerPhrase(c[0], Regles);
      assert.strictEqual(r.phraseCorrigee, c[1], c[0]);
      assert.ok(r.corrections.some(function (x) { return x.regle === c[2]; }), c[0] + " : règle " + c[2]);
    });
  });

  test("regles : explain-me-groupe juste après explain-me", function () {
    var ids = Regles.map(function (r) { return r.id; });
    assert.strictEqual(ids.indexOf("explain-me-groupe"), ids.indexOf("explain-me") + 1);
  });

  test("make-photo : noms composés avec photo", function () {
    [
      "We made a photo album", "I want to make a photo book", "Let's make a photo collage",
      "She makes photo collages", "I made a photo-book", "We are making a photo frame for grandma",
      "Make a photo album"
    ].forEach(function (p) {
      var r = Correcteur.corrigerPhrase(p, Regles);
      assert.strictEqual(r.corrections.length, 0, p);
      assert.strictEqual(r.phraseCorrigee, p, p);
    });
    [
      ["We made a photo album and I made a photo", "We made a photo album and I took a photo"],
      ["I made a photo, album later", "I took a photo, album later"]
    ].forEach(function (c) {
      var r = Correcteur.corrigerPhrase(c[0], Regles);
      assert.strictEqual(r.phraseCorrigee, c[1], c[0]);
      assert.strictEqual(r.corrections.length, 1, c[0]);
      assert.strictEqual(r.corrections[0].regle, "make-photo", c[0]);
    });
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
