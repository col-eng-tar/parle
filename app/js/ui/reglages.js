// Écran Réglages : vitesse du tuteur et « Tester ma voix ».
(function (racine) {
  function demarrer() {
    var doc = racine.document;
    var curseur = doc.getElementById("reglage-vitesse");
    if (!curseur) return;
    var affichage = doc.getElementById("reglage-vitesse-valeur");
    var stockage = racine.Parle.Stockage.creer(racine.localStorage);

    var vitesse = Number(stockage.lire("vitesse", 0.9));
    if (!(vitesse >= 0.6 && vitesse <= 1.2)) vitesse = 0.9;
    curseur.value = String(vitesse);
    affichage.textContent = vitesse.toFixed(1);

    var voix = racine.Parle.Voix.creer(racine, { vitesse: vitesse });

    curseur.addEventListener("input", function () {
      var v = Number(curseur.value);
      affichage.textContent = v.toFixed(1);
      voix.definirVitesse(v);
      stockage.ecrire("vitesse", v);
    });

    doc.getElementById("reglage-ecouter").addEventListener("click", function () {
      voix.dire("Hello! I'm your English coach.");
    });

    var resultat = doc.getElementById("reglage-compris");
    racine.Parle.Saisie.monter(doc.getElementById("reglage-saisie"), voix, function (texte) {
      resultat.textContent = "J'ai compris : " + texte;
    });
  }

  if (racine.document.readyState === "loading") racine.document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})(self);
