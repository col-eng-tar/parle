// CLI : node tests/valider-scenario.js app/scenarios/sc-x.js
// Affiche OK (code 0) ou la liste des erreurs (code 1).
"use strict";
var path = require("path");
var Validation = require(path.join(__dirname, "..", "app", "js", "coeur", "validation-scenario.js"));

var fichier = process.argv[2];
if (!fichier) { console.error("Usage : node tests/valider-scenario.js <fichier-scenario.js>"); process.exit(1); }

var scenario;
try {
  scenario = require(path.resolve(fichier));
} catch (e) {
  console.error("Impossible de charger " + fichier + " : " + e.message);
  process.exit(1);
}
var r = Validation.valider(scenario, []);
if (r.ok) { console.log("OK"); process.exit(0); }
r.erreurs.forEach(function (m) { console.error(m); });
process.exit(1);
