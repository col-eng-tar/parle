// Vérifie le workflow de publication et le guide d'installation (lecture texte, sans parseur YAML).
"use strict";
var fs = require("fs");
var path = require("path");
var racine = path.join(__dirname, "..");

module.exports = function (test, assert) {
  var yml = fs.readFileSync(path.join(racine, ".github", "workflows", "publier.yml"), "utf8");

  test("publier.yml : tests, dépendance, dossier app et branche main", function () {
    assert.ok(yml.indexOf("node tests/run.js") !== -1, "node tests/run.js");
    assert.ok(yml.indexOf("needs: tests") !== -1, "needs: tests");
    assert.ok(yml.indexOf("path: app") !== -1, "path: app");
    assert.ok(/branches:.*\bmain\b/.test(yml), "branches: main");
  });

  test("publier.yml : ne publie jamais la racine du dépôt", function () {
    assert.ok(!/path:\s*\.\/?\s*$/m.test(yml), "path: . ou path: ./ interdit");
  });

  test("guide d'installation sur le téléphone", function () {
    var f = path.join(racine, "docs", "INSTALLER-SUR-TELEPHONE.md");
    assert.ok(fs.existsSync(f), "guide absent");
    var t = fs.readFileSync(f, "utf8");
    ["GitHub Actions", "Installer l'application", "Sur l'écran d'accueil"].forEach(function (m) {
      assert.ok(t.indexOf(m) !== -1, "manque : " + m);
    });
  });
};
