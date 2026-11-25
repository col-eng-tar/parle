// Tests de la comparaison de prononciation.
"use strict";
var path = require("path");
var P = require(path.join(__dirname, "..", "app", "js", "coeur", "prononciation.js"));

module.exports = function (test, assert) {
  test("prononciation : phrase identique", function () {
    var r = P.comparer("Nice to meet you", "nice to meet you");
    assert.strictEqual(r.score, 100);
    assert.deepStrictEqual(r.manquants, []);
  });
  test("prononciation : mot manquant", function () {
    var r = P.comparer("My name is Colin", "my name colin");
    assert.strictEqual(r.score, 75);
    assert.deepStrictEqual(r.manquants, ["is"]);
  });
  test("prononciation : contractions dans les deux sens", function () {
    assert.strictEqual(P.comparer("I'm from Brussels", "I am from Brussels").score, 100);
    assert.strictEqual(P.comparer("I am from Brussels", "I'm from Brussels").score, 100);
  });
  test("prononciation : une lettre près (>= 5 lettres)", function () {
    assert.strictEqual(P.comparer("favourite", "favorite").mots[0].ok, true);
    assert.strictEqual(P.comparer("cat", "cut").mots[0].ok, false);
  });
  test("prononciation : nombres en chiffres et en lettres", function () {
    assert.strictEqual(P.comparer("I have 3 brothers", "I have three brothers").score, 100);
    assert.strictEqual(P.comparer("I have three brothers", "I have 3 brothers").score, 100);
  });
  test("prononciation : l'ordre compte", function () {
    assert.ok(P.comparer("I like tea", "tea I like").score < 100);
  });
  test("prononciation : texte entendu vide", function () {
    var r = P.comparer("I like tea", "");
    assert.strictEqual(r.score, 0);
    assert.deepStrictEqual(r.manquants, ["I", "like", "tea"]);
  });
  test("prononciation : mots gardent la forme d'origine", function () {
    var r = P.comparer("I'm here", "i am here");
    assert.strictEqual(r.mots[0].mot, "I'm");
    assert.strictEqual(r.mots[0].ok, true);
  });
  test("prononciation : contraction à moitié reconnue = mot non reconnu", function () {
    var r = P.comparer("I'm here", "i here");
    assert.strictEqual(r.mots[0].ok, false);
    assert.strictEqual(r.score, 50);
  });
};
