// Liste ordonnée des ids de scénarios (un fichier <id>.js par id, dans ce dossier).
(function (r) {
  var LISTE = [];
  if (typeof module !== "undefined" && module.exports) module.exports = LISTE;
  else r.ParleScenarios_index = LISTE;
})(typeof self !== "undefined" ? self : this);
