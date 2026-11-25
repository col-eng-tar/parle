// Écran Accueil : une carte par scénario valide. Garde la liste dans Parle.App.scenarios (Promise).
(function (racine) {
  var NIVEAUX = { debutant: "Débutant", intermediaire: "Intermédiaire", avance: "Avancé" };

  function el(doc, tag, classe, texte) {
    var e = doc.createElement(tag);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }

  function dessiner(liste) {
    var doc = racine.document;
    var zone = doc.getElementById("liste-scenarios");
    if (!zone) return;
    zone.textContent = "";
    if (!liste.length) {
      zone.appendChild(el(doc, "p", "vide", "Aucun scénario pour l'instant."));
      return;
    }
    liste.forEach(function (sc) {
      var carte = el(doc, "button", "carte");
      carte.type = "button";
      carte.setAttribute("data-scenario", sc.id);
      carte.appendChild(el(doc, "span", "carte-icone", sc.icone));
      var corps = el(doc, "span", "carte-corps");
      corps.appendChild(el(doc, "strong", "carte-titre", sc.titre));
      corps.appendChild(el(doc, "span", "carte-desc", sc.description));
      carte.appendChild(corps);
      carte.appendChild(el(doc, "span", "badge badge-" + sc.niveau, NIVEAUX[sc.niveau] || sc.niveau));
      carte.addEventListener("click", function () { racine.Parle.App.aller("conversation", { sc: sc.id }); });
      zone.appendChild(carte);
    });
  }

  var promesse = racine.Parle.Chargeur.charger(racine);
  racine.Parle.App.scenarios = promesse;
  promesse.then(dessiner, function (e) { console.error(e); dessiner([]); });
})(self);
