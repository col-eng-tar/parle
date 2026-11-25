// Liste ordonnée des ids de scénarios (un fichier <id>.js par id, dans ce dossier).
(function (r) {
  var LISTE = ["sc-se-presenter", "sc-cafe", "sc-support-technique", "sc-entretien-stage", "sc-week-end"];
  if (typeof module !== "undefined" && module.exports) module.exports = LISTE;
  else r.ParleScenarios_index = LISTE;
})(typeof self !== "undefined" ? self : this);
