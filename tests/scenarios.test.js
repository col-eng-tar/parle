// Valide chaque scénario listé dans app/scenarios/index.js (protège tous les futurs tickets contenu).
"use strict";
var fs = require("fs");
var path = require("path");
var dossier = path.join(__dirname, "..", "app", "scenarios");
var index = require(path.join(dossier, "index.js"));
var Validation = require(path.join(__dirname, "..", "app", "js", "coeur", "validation-scenario.js"));

module.exports = function (test, assert) {
  test("scenarios : index.js est une liste d'ids uniques", function () {
    assert.ok(Array.isArray(index));
    index.forEach(function (id) { assert.strictEqual(typeof id, "string"); });
    assert.strictEqual(new Set(index).size, index.length, "ids en double dans index.js");
  });

  index.forEach(function (id) {
    test("scenarios : " + id + " existe et passe le validateur", function () {
      var f = path.join(dossier, id + ".js");
      assert.ok(fs.existsSync(f), "fichier absent : " + id + ".js");
      var s = require(f);
      assert.strictEqual(s.id, id, "l'id du scénario doit être égal au nom du fichier");
      var autres = index.filter(function (x) { return x !== id; });
      var r = Validation.valider(s, autres);
      assert.deepStrictEqual(r.erreurs, []);
    });
  });

  test("scenarios : la fixture de test n'est pas listée", function () {
    assert.ok(index.indexOf("sc-test") === -1);
  });
};
