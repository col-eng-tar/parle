// Tests du mode IA (app/js/coeur/ia.js) avec un faux fetch et une fausse clé.
"use strict";
var fs = require("fs");
var path = require("path");
var racine = path.join(__dirname, "..");
var IA = require(path.join(racine, "app", "js", "coeur", "ia.js"));

var CLE = "cle-de-test";
var sc = { ia: { role: "You are a friendly waiter in a café.", objectif: "Get the learner to order a drink.", premiereReplique: "Hi!" } };

function params(extra) {
  return Object.assign({ cle: CLE, modele: "claude-haiku-5-5", niveau: "debutant", scenario: sc,
    historique: [{ qui: "tuteur", texte: "Hi!" }, { qui: "eleve", texte: "A coffee please" }] }, extra || {});
}

function faux(status, corps) {
  return function () {
    return Promise.resolve({ ok: status >= 200 && status < 300, status: status, json: function () { return Promise.resolve(corps); } });
  };
}

function ok(texte) { return { content: [{ type: "text", text: texte }] }; }

function rejet(promesse) {
  return promesse.then(function () { throw new Error("aurait dû être rejetée"); }, function (e) { return e; });
}

function fichiersJs(dossier) {
  var sortie = [];
  fs.readdirSync(dossier).forEach(function (n) {
    var p = path.join(dossier, n);
    if (fs.statSync(p).isDirectory()) sortie = sortie.concat(fichiersJs(p));
    else if (/\.js$/.test(n)) sortie.push(p);
  });
  return sortie;
}

module.exports = function (test, assert) {
  test("ia : requête (URL, méthode, 4 en-têtes exacts, corps)", function () {
    var r = IA.construireRequete(params());
    assert.strictEqual(r.url, "https://api.anthropic.com/v1/messages");
    assert.strictEqual(r.options.method, "POST");
    assert.deepStrictEqual(r.options.headers, {
      "content-type": "application/json",
      "x-api-key": CLE,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    });
    var corps = JSON.parse(r.options.body);
    assert.strictEqual(corps.model, "claude-haiku-5-5");
    assert.strictEqual(corps.max_tokens, 1500); // 1500 : la réflexion adaptative compte dans max_tokens
  });

  test("ia : le premier message est toujours user", function () {
    var m = JSON.parse(IA.construireRequete(params()).options.body).messages;
    assert.deepStrictEqual(m[0], { role: "user", content: "(The learner opens the app and is ready to talk.)" });
    assert.strictEqual(m[1].role, "assistant");
    assert.strictEqual(m[2].role, "user");
    var m2 = JSON.parse(IA.construireRequete(params({ historique: [{ qui: "eleve", texte: "Hello" }] })).options.body).messages;
    assert.strictEqual(m2.length, 1);
    assert.strictEqual(m2[0].role, "user");
    var m3 = JSON.parse(IA.construireRequete(params({ historique: [] })).options.body).messages;
    assert.strictEqual(m3[0].role, "user");
  });

  test("ia : l'historique est limité à 20 messages et commence par user", function () {
    [30, 31].forEach(function (n) {
      var h = [];
      for (var i = 0; i < n; i++) h.push({ qui: i % 2 === 0 ? "tuteur" : "eleve", texte: "m" + i });
      var m = JSON.parse(IA.construireRequete(params({ historique: h })).options.body).messages;
      assert.ok(m.length <= 20, "au plus 20, obtenu " + m.length);
      assert.strictEqual(m[0].role, "user");
      assert.strictEqual(m[m.length - 1].content, "m" + (n - 1));
    });
  });

  test("ia : system contient le rôle, l'objectif, le niveau et le format JSON", function () {
    var s = JSON.parse(IA.construireRequete(params()).options.body).system;
    assert.ok(s.indexOf(sc.ia.role) !== -1);
    assert.ok(s.indexOf(sc.ia.objectif) !== -1);
    assert.ok(s.indexOf("beginner (A1-A2)") !== -1);
    assert.ok(s.indexOf("\"corrections\"") !== -1 && s.indexOf("\"fini\"") !== -1);
    var i = JSON.parse(IA.construireRequete(params({ niveau: "avance" })).options.body).system;
    assert.ok(i.indexOf("advanced (B2-C1)") !== -1);
    var d = JSON.parse(IA.construireRequete(params({ niveau: undefined })).options.body).system;
    assert.ok(d.indexOf("intermediate (B1)") !== -1);
  });

  test("ia : lireReponse, JSON propre", function () {
    var r = IA.lireReponse(ok('{"reponse":"Sure! Which size?","corrections":[{"original":"I want","corrige":"I would like","explication":"Plus poli."}],"fini":true}'));
    assert.strictEqual(r.reponse, "Sure! Which size?");
    assert.strictEqual(r.corrections.length, 1);
    assert.strictEqual(r.corrections[0].corrige, "I would like");
    assert.strictEqual(r.fini, true);
  });

  test("ia : lireReponse, JSON entouré de texte", function () {
    var r = IA.lireReponse(ok('Here you go: {"reponse":"Hello!","corrections":[],"fini":false} Hope it helps.'));
    assert.strictEqual(r.reponse, "Hello!");
    assert.deepStrictEqual(r.corrections, []);
    assert.strictEqual(r.fini, false);
  });

  test("ia : lireReponse, texte non-JSON", function () {
    var r = IA.lireReponse(ok("Just some words, no braces."));
    assert.deepStrictEqual(r, { reponse: "Just some words, no braces.", corrections: [], fini: false });
    var r2 = IA.lireReponse(ok("broken {not json}"));
    assert.strictEqual(r2.reponse, "broken {not json}");
    assert.strictEqual(r2.fini, false);
  });

  test("ia : lireReponse, correction incomplète supprimée, blocs non-texte ignorés", function () {
    var json = { content: [{ type: "thinking", thinking: "" }, { type: "text", text: '{"reponse":"Ok","corrections":[{"original":"a"},{"corrige":"b"},{"original":"x","corrige":"y","explication":"z"}],"fini":false}' }] };
    var r = IA.lireReponse(json);
    assert.strictEqual(r.corrections.length, 1);
    assert.strictEqual(r.corrections[0].original, "x");
  });

  test("ia : appeler, 200 renvoie le résultat et passe l'URL et les options à fetch", async function () {
    var vu = null;
    var f = function (url, options) { vu = { url: url, options: options }; return faux(200, ok('{"reponse":"Hi","corrections":[],"fini":false}'))(); };
    var r = await IA.appeler(params(), f);
    assert.strictEqual(r.reponse, "Hi");
    assert.strictEqual(vu.url, "https://api.anthropic.com/v1/messages");
    assert.strictEqual(vu.options.headers["x-api-key"], CLE);
  });

  test("ia : appeler, codes d'erreur 401, 429, 400 credit, 503", async function () {
    var e = await rejet(IA.appeler(params(), faux(401, { error: { message: "invalid x-api-key" } })));
    assert.strictEqual(e.code, "cle-refusee");
    assert.ok(/Clé API refusée/.test(e.message));
    e = await rejet(IA.appeler(params(), faux(429, {})));
    assert.strictEqual(e.code, "trop-de-demandes");
    e = await rejet(IA.appeler(params(), faux(400, { error: { message: "Your credit balance is too low" } })));
    assert.strictEqual(e.code, "credit");
    e = await rejet(IA.appeler(params(), faux(503, {})));
    assert.strictEqual(e.code, "reseau");
    e = await rejet(IA.appeler(params(), faux(529, {})));
    assert.strictEqual(e.code, "reseau");
    e = await rejet(IA.appeler(params(), faux(404, { error: { message: "model" } })));
    assert.strictEqual(e.code, "requete");
  });

  test("ia : appeler, erreur réseau et corps illisible", async function () {
    var e = await rejet(IA.appeler(params(), function () { return Promise.reject(new TypeError("Failed to fetch")); }));
    assert.strictEqual(e.code, "reseau");
    e = await rejet(IA.appeler(params(), function () { throw new Error("boum"); }));
    assert.strictEqual(e.code, "reseau");
    e = await rejet(IA.appeler(params(), faux(200, { content: [] })));
    assert.strictEqual(e.code, "reponse-incomplete");
  });

  test("ia : appeler, délai dépassé", async function () {
    var e = await rejet(IA.appeler(params({ delaiMs: 30 }), function () { return new Promise(function () {}); }));
    assert.strictEqual(e.code, "reseau");
  });

  test("ia : thinking seul + max_tokens, JSON tronqué, thinking + JSON valide", async function () {
    var e = await rejet(IA.appeler(params(), faux(200, { content: [{ type: "thinking", thinking: "" }], stop_reason: "max_tokens" })));
    assert.strictEqual(e.code, "reponse-incomplete");
    assert.ok(/pas pu terminer/.test(e.message) && !/connexion/.test(e.message));
    e = await rejet(IA.appeler(params(), faux(200, { content: [{ type: "text", text: "{\"reponse\":\"Hello there, nice to meet you! What is your na" }], stop_reason: "max_tokens" })));
    assert.strictEqual(e.code, "reponse-incomplete");
    e = await rejet(IA.appeler(params(), faux(200, { content: [{ type: "text", text: "{\"reponse\":\"Hi" }], stop_reason: "end_turn" })));
    assert.strictEqual(e.code, "reponse-incomplete");
    e = await rejet(IA.appeler(params(), faux(200, { content: [{ type: "text", text: "Plain text but cut" }], stop_reason: "max_tokens" })));
    assert.strictEqual(e.code, "reponse-incomplete");
    var r = await IA.appeler(params(), faux(200, { content: [{ type: "thinking", thinking: "" }, { type: "text", text: "{\"reponse\":\"Hello!\",\"corrections\":[],\"fini\":false}" }], stop_reason: "end_turn" }));
    assert.strictEqual(r.reponse, "Hello!");
    r = await IA.appeler(params(), faux(200, ok("Just plain text, no JSON.")));
    assert.strictEqual(r.reponse, "Just plain text, no JSON.");
  });

  test("ia : max_tokens vaut 1500 et ni thinking ni effort ne sont envoyés", function () {
    var corps = JSON.parse(IA.construireRequete(params()).options.body);
    assert.strictEqual(corps.max_tokens, 1500);
    assert.ok(!("thinking" in corps) && !("output_config" in corps));
  });

  test("ia : fusion des corrections sans doublon", function () {
    var hors = [{ original: "I am agree", corrige: "I agree", explication: "a" }];
    var ia = [{ original: "i am agree", corrige: "I Agree", explication: "b" }, { original: "x", corrige: "y", explication: "c" }];
    var f = IA.fusionnerCorrections(hors, ia);
    assert.strictEqual(f.length, 2);
    assert.strictEqual(f[0].explication, "a");
    assert.strictEqual(f[1].corrige, "y");
    assert.deepStrictEqual(IA.fusionnerCorrections(undefined, undefined), []);
  });

  test("ia : aucun console.log de la clé dans app/js/", function () {
    fichiersJs(path.join(racine, "app", "js")).forEach(function (f) {
      fs.readFileSync(f, "utf8").split("\n").forEach(function (ligne, i) {
        assert.ok(!(/console\.(log|info|debug)/.test(ligne) && /cle|x-api-key|apiKey/i.test(ligne)),
          path.relative(racine, f) + ":" + (i + 1) + " journalise la clé");
      });
    });
  });

  test("ia : l'URL de l'API est la seule URL https dans app/js/", function () {
    fichiersJs(path.join(racine, "app", "js")).forEach(function (f) {
      var trouvees = fs.readFileSync(f, "utf8").match(/https?:\/\/[^\s"')]+/g) || [];
      trouvees.forEach(function (u) {
        assert.strictEqual(u, "https://api.anthropic.com/v1/messages", path.relative(racine, f) + " : " + u);
      });
    });
  });
};
