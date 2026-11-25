// Tests du validateur de scénarios, de la CLI, du chargeur et du serveur de fixtures.
"use strict";
var fs = require("fs");
var os = require("os");
var path = require("path");
var vm = require("vm");
var http = require("http");
var cp = require("child_process");
var racine = path.join(__dirname, "..");
var Validation = require(path.join(racine, "app", "js", "coeur", "validation-scenario.js"));
var Chargeur = require(path.join(racine, "app", "js", "ui", "chargeur-scenarios.js"));
var serveur = require(path.join(racine, "outils", "serveur.js"));
var sc = require(path.join(__dirname, "fixtures", "sc-test.js"));

function copie(o) { return JSON.parse(JSON.stringify(o)); }

function requete(port, chemin) {
  return new Promise(function (resolve, reject) {
    http.get({ host: "127.0.0.1", port: port, path: chemin }, function (res) {
      var corps = "";
      res.on("data", function (c) { corps += c; });
      res.on("end", function () { resolve({ code: res.statusCode, corps: corps }); });
    }).on("error", reject);
  });
}

function charger(code) {
  var m = { exports: {} };
  vm.runInNewContext(code, { module: m });
  return m.exports;
}

// Fausse fenêtre : un <script> injecté exécute le fichier correspondant (ou échoue).
function fausseFenetre(search, fichiers) {
  var fen = { location: { search: search }, ParleScenarios: [], Parle: { ValidationScenario: Validation } };
  fen.document = {
    createElement: function () { return {}; },
    head: {
      appendChild: function (s) {
        setTimeout(function () {
          var f = fichiers[s.src];
          if (f === undefined) { s.onerror(); return; }
          new Function("self", fs.readFileSync(f, "utf8"))(fen);
          s.onload();
        }, 0);
      }
    }
  };
  return fen;
}

module.exports = function (test, assert) {
  function refuse(modif, morceau, autres) {
    var s = copie(sc);
    modif(s);
    var r = Validation.valider(s, autres || []);
    assert.strictEqual(r.ok, false);
    assert.ok(r.erreurs.some(function (m) { return m.indexOf("sc-test") !== -1 && m.indexOf(morceau) !== -1; }),
      "attendu « " + morceau + " » avec l'id dans : " + JSON.stringify(r.erreurs));
    return r;
  }

  test("validateur : accepte sc-test.js", function () {
    var r = Validation.valider(sc, []);
    assert.deepStrictEqual(r, { ok: true, erreurs: [] });
  });

  test("validateur : accepte l'exemple du bloc de code de docs/FORMAT-SCENARIO.md", function () {
    var md = fs.readFileSync(path.join(racine, "docs", "FORMAT-SCENARIO.md"), "utf8");
    var m = /```js\n([\s\S]*?)\n```/.exec(md);
    assert.ok(m, "bloc js introuvable");
    var r = Validation.valider(charger(m[1]), []);
    assert.deepStrictEqual(r.erreurs, []);
    assert.strictEqual(r.ok, true);
  });

  test("validateur : chaque champ du format est documenté", function () {
    var md = fs.readFileSync(path.join(racine, "docs", "FORMAT-SCENARIO.md"), "utf8");
    ["id", "titre", "description", "niveau", "icone", "ia.role", "ia.objectif", "ia.premiereReplique", "script.debut",
      "script.etapes", "tuteur", "aide", "modele", "attentes", "motsCles", "reaction", "suite", "sinon", "fin", "vocabulaire"
    ].forEach(function (c) { assert.ok(md.indexOf("`" + c + "`") !== -1, "non documenté : " + c); });
  });

  test("validateur : refuse une suite inconnue (message avec l'id, l'étape et la suite)", function () {
    var r = refuse(function (s) { s.script.etapes.e1.attentes[0].suite = "zz"; }, "zz");
    assert.ok(r.erreurs.some(function (m) { return m.indexOf("e1") !== -1; }));
  });
  test("validateur : refuse une étape inatteignable", function () {
    refuse(function (s) { s.script.etapes.e9 = { tuteur: "Hi", fin: true }; }, "e9");
  });
  test("validateur : refuse l'absence de fin", function () {
    refuse(function (s) { delete s.script.etapes.e4.fin; s.script.etapes.e4.aide = "a"; }, "e4");
    refuse(function (s) {
      s.script.etapes.e2.attentes[0].suite = "e3";
      s.script.etapes.e3.attentes[0].suite = "e2";
      delete s.script.etapes.e1.attentes[1];
      s.script.etapes.e1.attentes.length = 1;
      s.script.etapes.e1.attentes[0].suite = "e2";
    }, "fin");
  });
  test("validateur : refuse un modèle qui ne déclenche aucune attente", function () {
    refuse(function (s) { s.script.etapes.e1.modele = "Pizza"; }, "modele");
  });
  test("validateur : refuse un niveau inconnu", function () {
    refuse(function (s) { s.niveau = "expert"; }, "niveau");
  });
  test("validateur : refuse un id en double et un id mal formé", function () {
    refuse(function () {}, "déjà utilisé", ["sc-test"]);
    refuse(function (s) { s.id = "sc-test"; s.script.debut = "e1"; }, "déjà utilisé", ["sc-test"]);
    var s = copie(sc); s.id = "Test_1";
    assert.ok(Validation.valider(s, []).erreurs.some(function (m) { return m.indexOf("Test_1") !== -1 && m.indexOf("id invalide") !== -1; }));
  });
  test("validateur : champs obligatoires, mots-clés vides, fin avec attentes", function () {
    refuse(function (s) { delete s.ia.role; }, "ia.role");
    refuse(function (s) { delete s.titre; }, "titre");
    refuse(function (s) { s.script.etapes.e1.attentes[0].motsCles = [" "]; }, "mot-clé");
    refuse(function (s) { delete s.script.etapes.e1.sinon; }, "sinon");
    refuse(function (s) { s.script.etapes.e4.attentes = []; }, "attentes");
    refuse(function (s) { s.vocabulaire = [{ en: "x" }]; }, "vocabulaire");
  });

  test("validateur : refuse une fonction dans les données", function () {
    var s = copie(sc);
    s.script.etapes.e1.attentes[0].test = function () { return true; };
    var r = Validation.valider(s, []);
    assert.strictEqual(r.ok, false);
    assert.ok(r.erreurs.some(function (m) { return m.indexOf("sc-test") !== -1 && m.indexOf("fonction") !== -1; }));
  });

  test("CLI : sc-test.js -> OK, code 0 ; suite inconnue -> code 1 avec zz et l'id", function () {
    var cli = path.join(__dirname, "valider-scenario.js");
    var ok = cp.spawnSync(process.execPath, [cli, path.join(__dirname, "fixtures", "sc-test.js")], { encoding: "utf8" });
    assert.strictEqual(ok.status, 0);
    assert.strictEqual(ok.stdout.trim(), "OK");

    var s = copie(sc);
    s.script.etapes.e1.attentes[0].suite = "zz";
    var dossier = fs.mkdtempSync(path.join(os.tmpdir(), "parle-cli-"));
    var f = path.join(dossier, "sc-mauvais.js");
    try {
      fs.writeFileSync(f, "module.exports = " + JSON.stringify(s) + ";");
      var ko = cp.spawnSync(process.execPath, [cli, f], { encoding: "utf8" });
      assert.strictEqual(ko.status, 1);
      assert.ok(ko.stderr.indexOf("zz") !== -1 && ko.stderr.indexOf("sc-test") !== -1, ko.stderr);
    } finally {
      fs.rmSync(dossier, { recursive: true, force: true });
    }
  });

  var fichiers = {
    "scenarios/index.js": path.join(racine, "app", "scenarios", "index.js"),
    "__fixtures/sc-test.js": path.join(__dirname, "fixtures", "sc-test.js")
  };

  test("chargeur : liste vide, sans fixture -> aucun scénario", async function () {
    var fen = fausseFenetre("?clavier=1", fichiers);
    assert.deepStrictEqual(await Chargeur.charger(fen), []);
  });

  test("chargeur : ?debug=1&fixture=1 charge sc-test ; sans debug, jamais", async function () {
    var l = await Chargeur.charger(fausseFenetre("?debug=1&fixture=1", fichiers));
    assert.deepStrictEqual(l.map(function (x) { return x.id; }), ["sc-test"]);
    assert.deepStrictEqual(await Chargeur.charger(fausseFenetre("?fixture=1", fichiers)), []);
  });

  test("chargeur : fixture absente (404) sautée sans erreur", async function () {
    var l = await Chargeur.charger(fausseFenetre("?debug=1&fixture=1", { "scenarios/index.js": fichiers["scenarios/index.js"] }));
    assert.deepStrictEqual(l, []);
  });

  test("chargeur : un scénario invalide est écarté avec console.error, les autres restent", async function () {
    var dossier = fs.mkdtempSync(path.join(os.tmpdir(), "parle-chg-"));
    var erreurs = [];
    var ancien = console.error;
    console.error = function (m) { erreurs.push(String(m)); };
    try {
      var mauvais = copie(sc); mauvais.id = "sc-casse"; mauvais.script.etapes.e1.attentes[0].suite = "zz";
      var f = path.join(dossier, "mauvais.js");
      fs.writeFileSync(f, "(function(r){r.ParleScenarios=r.ParleScenarios||[];r.ParleScenarios.push(" + JSON.stringify(mauvais) + ");})(self);");
      var idx = path.join(dossier, "index.js");
      fs.writeFileSync(idx, "self.ParleScenarios_index = ['sc-casse', 'sc-test'];");
      var l = await Chargeur.charger(fausseFenetre("", {
        "scenarios/index.js": idx,
        "scenarios/sc-casse.js": f,
        "scenarios/sc-test.js": fichiers["__fixtures/sc-test.js"]
      }));
      assert.deepStrictEqual(l.map(function (x) { return x.id; }), ["sc-test"]);
      assert.ok(erreurs.some(function (m) { return m.indexOf("sc-casse") !== -1 && m.indexOf("zz") !== -1; }), erreurs.join("|"));
    } finally {
      console.error = ancien;
      fs.rmSync(dossier, { recursive: true, force: true });
    }
  });

  test("serveur : /__fixtures/ servi seulement avec fixtures activées", async function () {
    var avec = serveur.creerServeur({ fixtures: true });
    var sans = serveur.creerServeur({ fixtures: false });
    await new Promise(function (r) { avec.listen(0, "127.0.0.1", r); });
    await new Promise(function (r) { sans.listen(0, "127.0.0.1", r); });
    try {
      var a = await requete(avec.address().port, "/__fixtures/sc-test.js");
      assert.strictEqual(a.code, 200);
      assert.ok(a.corps.indexOf('id: "sc-test"') !== -1);
      assert.strictEqual((await requete(avec.address().port, "/__fixtures/absent.js")).code, 404);
      assert.strictEqual((await requete(avec.address().port, "/__fixtures/../../CLAUDE.md")).code, 403);
      assert.strictEqual((await requete(sans.address().port, "/__fixtures/sc-test.js")).code, 404);
      assert.strictEqual((await requete(sans.address().port, "/index.html")).code, 200);
    } finally {
      await new Promise(function (r) { avec.close(r); });
      await new Promise(function (r) { sans.close(r); });
    }
  });
};
