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

  test("dialogue : normaliserNegations (forme longue, cannot en un mot)", function () {
    var N = Dialogue.normaliserNegations;
    assert.strictEqual(N("the internet doesn't work"), "the internet does not work");
    assert.strictEqual(N("i can not connect"), "i cannot connect");
    assert.strictEqual(N("i can't"), "i cannot");
    assert.strictEqual(N("i don't know"), "i do not know");
    assert.strictEqual(N(""), "");
    assert.strictEqual(N("it won't start"), "it will not start");
    assert.strictEqual(N("it isn't on"), "it is not on");
    assert.strictEqual(N("they aren't here"), "they are not here");
    assert.strictEqual(N("i haven't"), "i have not");
  });

  test("dialogue : normaliser reste inchangé (négations conservées)", function () {
    assert.strictEqual(Dialogue.normaliser("I don't know"), "i don't know");
    assert.strictEqual(Dialogue.normaliser("It doesn’t work"), "it doesn't work");
  });

  test("dialogue : correspond, négations longues et courtes équivalentes", function () {
    function C(mc, phrase) { return Dialogue.correspond([{ motsCles: mc, reaction: "ok", suite: "x" }], phrase); }
    var oui = [
      [["doesn't work"], "The internet does not work"], [["does not work"], "It doesn't work"],
      [["doesn't work"], "It doesn’t work"], [["isn't working"], "It is not working"],
      [["is not working"], "It isn't working"], [["not working"], "It isn't working"],
      [["aren't open"], "They are not open"], [["don't need"], "I do not need it"],
      [["didn't"], "I did not"], [["haven't"], "I have not"], [["wasn't"], "It was not good"],
      [["couldn't"], "I could not"], [["won't start"], "It will not start"],
      [["can't connect"], "I cannot connect"], [["can't connect"], "I can not connect"],
      [["cannot connect"], "I can't connect"], [["can not"], "Sorry, I can't"]
    ];
    oui.forEach(function (c) { assert.strictEqual(C(c[0], c[1]), 0, c[0] + " / " + c[1]); });
    var non = [
      [["i can"], "I can't"], [["i can"], "I cannot"], [["doesn't"], "Does it work?"],
      [["not"], "Nothing works"], [["isn't"], "Is it on?"], [["don't"], "I do it every day"]
    ];
    non.forEach(function (c) { assert.strictEqual(C(c[0], c[1]), -1, c[0] + " / " + c[1]); });
  });

  test("dialogue : vrais scénarios, modèles reconnus et phrases avec négation longue", function () {
    var ids = require(path.join(racine, "app", "scenarios", "index.js"));
    function charge(id) { return require(path.join(racine, "app", "scenarios", id + ".js")); }
    function joue(id, etape, phrase) {
      var at = charge(id).script.etapes[etape].attentes;
      var i = Dialogue.correspond(at, phrase);
      return i < 0 ? "sinon" : at[i].suite;
    }
    ids.forEach(function (id) {
      var etapes = charge(id).script.etapes;
      Object.keys(etapes).forEach(function (k) {
        var e = etapes[k];
        if (!e.attentes || !e.attentes.length) return;
        assert.ok(Dialogue.correspond(e.attentes, e.modele) >= 0, id + " " + k + " : modele non reconnu");
      });
    });
    assert.strictEqual(joue("sc-support-technique", "e1", "The internet does not work"), "e2");
    assert.strictEqual(joue("sc-cafe", "e6", "I do not need a receipt"), "e7");
    assert.strictEqual(joue("sc-week-end", "e5", "Sorry, I cannot"), "e6");
  });
};
