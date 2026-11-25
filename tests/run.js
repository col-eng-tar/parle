// Lance tous les fichiers tests/*.test.js.
// Chaque fichier exporte une fonction (test, assert) qui déclare ses tests :
//   module.exports = function (test, assert) {
//     test("nom du test", function () { assert.strictEqual(1 + 1, 2); });
//     test("test asynchrone", async function () { ... });
//   };
// Code de sortie : 0 si tout passe, 1 sinon.
"use strict";
var fs = require("fs");
var path = require("path");
var assert = require("assert");

var dossier = __dirname;
var fichiers = fs.readdirSync(dossier).filter(function (f) { return /\.test\.js$/.test(f); }).sort();
var tests = [];

fichiers.forEach(function (f) {
  var declarer = require(path.join(dossier, f));
  if (typeof declarer !== "function") throw new Error(f + " doit exporter une fonction (test, assert)");
  declarer(function (nom, fn) { tests.push({ fichier: f, nom: nom, fn: fn }); }, assert);
});

(async function () {
  var echecs = 0;
  for (var i = 0; i < tests.length; i++) {
    var t = tests[i];
    try {
      await t.fn();
      console.log("  ok   " + t.fichier + " › " + t.nom);
    } catch (e) {
      echecs++;
      console.log("  ÉCHEC " + t.fichier + " › " + t.nom + "\n       " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join("\n       ") : e));
    }
  }
  console.log("\n" + (tests.length - echecs) + "/" + tests.length + " tests passent (" + fichiers.length + " fichiers)");
  process.exit(echecs === 0 ? 0 : 1);
})();
