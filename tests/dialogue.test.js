// Tests du moteur de dialogue hors-ligne.
"use strict";
var path = require("path");
var racine = path.join(__dirname, "..");
var Dialogue = require(path.join(racine, "app", "js", "coeur", "dialogue.js"));
var sc = require(path.join(__dirname, "fixtures", "sc-test.js"));

function copie(o) { return JSON.parse(JSON.stringify(o)); }

module.exports = function (test, assert) {
  test("dialogue : normaliser (apostrophe typographique, ponctuation, espaces)", function () {
    assert.strictEqual(Dialogue.normaliser("I’m  OK!!"), "i'm ok");
    assert.strictEqual(Dialogue.normaliser("  Hello,   World?  "), "hello world");
    assert.strictEqual(Dialogue.normaliser(null), "");
  });

  test("dialogue : mots entiers (Miami ne déclenche pas « i am »)", function () {
    var att = [{ motsCles: ["i am"], reaction: "x", suite: "y" }];
    assert.strictEqual(Dialogue.correspond(att, "I'm from Miami"), -1);
    assert.strictEqual(Dialogue.correspond(att, "I am Colin"), 0);
    assert.strictEqual(Dialogue.correspond(att, "Well, I am. Yes"), 0);
    assert.strictEqual(Dialogue.correspond(att, "Hi, I’m Colin"), -1);
  });

  test("dialogue : la première attente qui correspond gagne", function () {
    var att = [
      { motsCles: ["tea"], reaction: "a", suite: "x" },
      { motsCles: ["tea", "coffee"], reaction: "b", suite: "y" }
    ];
    assert.strictEqual(Dialogue.correspond(att, "coffee and tea"), 0);
  });

  test("dialogue : embranchement vers 2 étapes différentes", function () {
    var a = Dialogue.creer(sc);
    a.demarrer();
    assert.strictEqual(a.repondre("I like coffee").etape, "e2");
    var b = Dialogue.creer(sc);
    b.demarrer();
    assert.strictEqual(b.repondre("Tea please!").etape, "e3");
  });

  test("dialogue : demarrer() et repondre() réussi", function () {
    var d = Dialogue.creer(sc);
    var s = d.demarrer();
    assert.deepStrictEqual(s, { tuteur: sc.script.etapes.e1.tuteur, aide: sc.script.etapes.e1.aide, etape: "e1" });
    var r = d.repondre("Coffee");
    assert.strictEqual(r.reaction, "Coffee, nice!");
    assert.strictEqual(r.tuteur, sc.script.etapes.e2.tuteur);
    assert.strictEqual(r.reussi, true);
    assert.strictEqual(r.fini, false);
  });

  test("dialogue : sinon puis 3 échecs de suite -> étape suivante avec le modèle", function () {
    var d = Dialogue.creer(sc);
    d.demarrer();
    var r1 = d.repondre("blah");
    assert.strictEqual(r1.reaction, "Sorry, coffee or tea?");
    assert.strictEqual(r1.etape, "e1");
    assert.strictEqual(r1.reussi, false);
    var r2 = d.repondre("blah blah");
    assert.strictEqual(r2.etape, "e1");
    var r3 = d.repondre("nothing");
    assert.strictEqual(r3.etape, "e2");
    assert.strictEqual(r3.reussi, false);
    assert.ok(r3.reaction.indexOf("Let's move on.") === 0);
    assert.ok(r3.reaction.indexOf('A good answer was: "I like coffee."') !== -1, r3.reaction);
  });

  test("dialogue : un succès remet le compteur d'échecs à zéro", function () {
    var d = Dialogue.creer(sc);
    d.demarrer();
    d.repondre("blah");
    d.repondre("blah");
    d.repondre("tea");           // réussi -> e3
    assert.strictEqual(d.repondre("hmm").etape, "e3");
    assert.strictEqual(d.repondre("hmm").etape, "e3");
    assert.strictEqual(d.repondre("hmm").etape, "e4");
  });

  test("dialogue : fini, erreur après la fin, erreur avant demarrer", function () {
    var d = Dialogue.creer(sc);
    assert.throws(function () { d.repondre("x"); });
    d.demarrer();
    d.repondre("tea");
    var r = d.repondre("yes");
    assert.strictEqual(r.fini, true);
    assert.strictEqual(r.etape, "e4");
    assert.throws(function () { d.repondre("encore"); }, /termin/);
  });

  test("dialogue : historique et stats (répliques, mots, réussites, échecs)", function () {
    var d = Dialogue.creer(sc);
    d.demarrer();
    d.repondre("Hmm");                     // échec, 1 mot
    d.repondre("I like coffee a lot!");    // réussite, 5 mots
    var h = d.historique();
    assert.deepStrictEqual(h.map(function (x) { return x.qui; }), ["tuteur", "eleve", "tuteur", "eleve", "tuteur"]);
    assert.strictEqual(h[1].texte, "Hmm");
    assert.strictEqual(h[1].etape, "e1");
    assert.deepStrictEqual(d.stats(), { repliques: 2, mots: 6, reussites: 1, echecs: 1 });
  });

  test("dialogue : demarrer() deux fois ne duplique pas l'historique", function () {
    var d = Dialogue.creer(copie(sc));
    d.demarrer();
    d.demarrer();
    assert.strictEqual(d.historique().length, 1);
  });
};
