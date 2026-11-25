// Tests de la brique voix (reconnaissance + synthèse) avec une fausse fenêtre.
"use strict";
var path = require("path");
var Voix = require(path.join(__dirname, "..", "app", "js", "ui", "voix.js"));

function fauxReco() {
  function Reco() { Reco.derniere = this; this.demarree = false; }
  Reco.prototype.start = function () { this.demarree = true; };
  Reco.prototype.stop = function () { this.arretee = true; if (this.onend) this.onend(); };
  return Reco;
}

function fauxSynthese(voix) {
  var s = { journal: [], dernier: null };
  s.getVoices = function () { return voix; };
  s.cancel = function () { s.journal.push("cancel"); };
  s.speak = function (u) { s.journal.push("speak"); s.dernier = u; };
  return s;
}

function Enonce(texte) { this.text = texte; }

function fenetre(extra, search) {
  var f = { location: { search: search || "" } };
  Object.keys(extra || {}).forEach(function (k) { f[k] = extra[k]; });
  return f;
}

function resultat(transcript, confidence) {
  return { results: [[{ transcript: transcript, confidence: confidence }]] };
}

module.exports = function (test, assert) {
  test("voix : disponible() sans rien", function () {
    assert.deepStrictEqual(Voix.creer(fenetre()).disponible(), { ecoute: false, parole: false });
  });
  test("voix : disponible() avec webkitSpeechRecognition seul", function () {
    var v = Voix.creer(fenetre({ webkitSpeechRecognition: fauxReco() }));
    assert.deepStrictEqual(v.disponible(), { ecoute: true, parole: false });
  });
  test("voix : disponible() avec tout", function () {
    var v = Voix.creer(fenetre({ SpeechRecognition: fauxReco(), speechSynthesis: fauxSynthese([]) }));
    assert.deepStrictEqual(v.disponible(), { ecoute: true, parole: true });
  });
  test("voix : disponible() avec tout + ?clavier=1 -> pas d'écoute", function () {
    var v = Voix.creer(fenetre({ SpeechRecognition: fauxReco(), speechSynthesis: fauxSynthese([]) }, "?clavier=1"));
    assert.deepStrictEqual(v.disponible(), { ecoute: false, parole: true });
  });

  test("voix : ecouter() nettoie le texte et donne la confiance", async function () {
    var Reco = fauxReco();
    var v = Voix.creer(fenetre({ SpeechRecognition: Reco }));
    var p = v.ecouter();
    assert.strictEqual(v.enEcoute(), true);
    Reco.derniere.onresult(resultat("  hello   world ", 0.92));
    Reco.derniere.onend();
    assert.deepStrictEqual(await p, { texte: "hello world", confiance: 0.92 });
    assert.strictEqual(v.enEcoute(), false);
  });

  test("voix : ecouter() règle lang en-US, une seule phrase", function () {
    var Reco = fauxReco();
    var v = Voix.creer(fenetre({ SpeechRecognition: Reco }));
    v.ecouter().catch(function () {});
    var r = Reco.derniere;
    assert.strictEqual(r.lang, "en-US");
    assert.strictEqual(r.continuous, false);
    assert.strictEqual(r.interimResults, false);
    assert.strictEqual(r.maxAlternatives, 1);
    assert.strictEqual(r.demarree, true);
    r.onend();
  });

  test("voix : les 4 erreurs sont traduites", async function () {
    var cas = [
      ["not-allowed", "micro-refuse", "Autorise le micro dans les réglages du navigateur."],
      ["service-not-allowed", "micro-refuse", "Autorise le micro dans les réglages du navigateur."],
      ["no-speech", "rien-entendu", "Je n'ai rien entendu, réessaie."],
      ["network", "pas-de-reseau", "La reconnaissance vocale a besoin d'Internet. Tu peux écrire ta réponse."]
    ];
    for (var i = 0; i < cas.length; i++) {
      var Reco = fauxReco();
      var v = Voix.creer(fenetre({ SpeechRecognition: Reco }));
      var p = v.ecouter();
      Reco.derniere.onerror({ error: cas[i][0] });
      var e = await p.then(function () { return null; }, function (x) { return x; });
      assert.ok(e, cas[i][0]);
      assert.strictEqual(e.code, cas[i][1]);
      assert.strictEqual(e.message, cas[i][2]);
    }
  });

  test("voix : erreur indisponible sans API, et autre pour le reste", async function () {
    var e = await Voix.creer(fenetre()).ecouter().then(function () { return null; }, function (x) { return x; });
    assert.strictEqual(e.code, "indisponible");
    assert.strictEqual(e.message, "Ton navigateur ne reconnaît pas la voix : écris ta réponse.");
    var Reco = fauxReco();
    var v = Voix.creer(fenetre({ SpeechRecognition: Reco }));
    var p = v.ecouter();
    Reco.derniere.onerror({ error: "audio-capture" });
    e = await p.then(function () { return null; }, function (x) { return x; });
    assert.strictEqual(e.code, "autre");
    assert.ok(e.message.indexOf("audio-capture") !== -1);
  });

  test("voix : résultat vide -> rien-entendu ; arreter() sans rien -> rien-entendu", async function () {
    var Reco = fauxReco();
    var v = Voix.creer(fenetre({ SpeechRecognition: Reco }));
    var p = v.ecouter();
    Reco.derniere.onresult(resultat("   ", 0.5));
    var e = await p.then(function () { return null; }, function (x) { return x; });
    assert.strictEqual(e.code, "rien-entendu");
    p = v.ecouter();
    v.arreter();
    assert.strictEqual(Reco.derniere.arretee, true);
    e = await p.then(function () { return null; }, function (x) { return x; });
    assert.strictEqual(e.code, "rien-entendu");
  });

  test("voix : dire() choisit en-US, cancel avant speak, résolu sur onend", async function () {
    var synth = fauxSynthese([
      { lang: "fr-FR", name: "fr" }, { lang: "en-GB", name: "gb" }, { lang: "en-US", name: "us" }
    ]);
    var v = Voix.creer(fenetre({ speechSynthesis: synth, SpeechSynthesisUtterance: Enonce }));
    var fini = false;
    var p = v.dire("Hello").then(function () { fini = true; });
    assert.deepStrictEqual(synth.journal, ["cancel", "speak"]);
    assert.strictEqual(synth.dernier.voice.name, "us");
    assert.strictEqual(synth.dernier.rate, 0.9);
    assert.strictEqual(synth.dernier.text, "Hello");
    await Promise.resolve();
    assert.strictEqual(fini, false);
    synth.dernier.onend();
    await p;
    assert.strictEqual(fini, true);
  });

  test("voix : dire() retombe sur une voix en-* et applique la vitesse", function () {
    var synth = fauxSynthese([{ lang: "fr-FR", name: "fr" }, { lang: "en-GB", name: "gb" }]);
    var v = Voix.creer(fenetre({ speechSynthesis: synth, SpeechSynthesisUtterance: Enonce }), { vitesse: 1.1 });
    v.dire("Hi");
    assert.strictEqual(synth.dernier.voice.name, "gb");
    assert.strictEqual(synth.dernier.rate, 1.1);
  });

  test("voix : dire() se résout tout de suite sans speechSynthesis", async function () {
    await Voix.creer(fenetre()).dire("Hello");
  });
};
