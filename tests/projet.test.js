// Vérifications de base du dépôt. Ne pas supprimer.
"use strict";
var fs = require("fs");
var path = require("path");
var racine = path.join(__dirname, "..");

function tousLesFichiers(dossier, acc) {
  acc = acc || [];
  fs.readdirSync(dossier, { withFileTypes: true }).forEach(function (e) {
    if (e.name === ".git" || e.name === "node_modules") return;
    var p = path.join(dossier, e.name);
    if (e.isDirectory()) tousLesFichiers(p, acc); else acc.push(p);
  });
  return acc;
}

module.exports = function (test, assert) {
  test("CLAUDE.md existe", function () {
    assert.ok(fs.existsSync(path.join(racine, "CLAUDE.md")));
  });

  test("aucune dépendance npm (pas de node_modules ni de dependencies)", function () {
    assert.ok(!fs.existsSync(path.join(racine, "node_modules")), "node_modules ne doit pas exister");
    var pkg = path.join(racine, "package.json");
    if (fs.existsSync(pkg)) {
      var j = JSON.parse(fs.readFileSync(pkg, "utf8"));
      assert.ok(!j.dependencies || Object.keys(j.dependencies).length === 0, "pas de dependencies");
    }
  });

  test("aucune clé API Anthropic dans le dépôt", function () {
    var motif = /sk-ant-[A-Za-z0-9_-]{8,}/;
    tousLesFichiers(racine).forEach(function (f) {
      if (/\.(png|jpg|ico)$/i.test(f)) return;
      var texte = fs.readFileSync(f, "utf8");
      assert.ok(!motif.test(texte), "clé API trouvée dans " + path.relative(racine, f));
    });
  });
};
