// Écran Réglages : vitesse du tuteur et « Tester ma voix ».
(function (racine) {
  // Bloc « Tuteur IA » : la clé n'est lue et écrite que par Stockage (clé « cleApi »).
  function montrerReglagesIa(doc, stockage) {
    var champCle = doc.getElementById("ia-cle");
    if (!champCle) return;
    var modele = doc.getElementById("ia-modele");
    var niveau = doc.getElementById("ia-niveau");
    var active = doc.getElementById("ia-active");
    var info = doc.getElementById("ia-resultat");
    var afficher = doc.getElementById("ia-afficher");

    function etatCle() {
      var a = !!stockage.lire("cleApi", "");
      champCle.value = "";
      champCle.placeholder = a ? "Clé enregistrée sur cet appareil" : "Colle ta clé ici";
    }
    etatCle();
    modele.value = stockage.lire("modeleIa", racine.Parle.IA.MODELE_DEFAUT) || racine.Parle.IA.MODELE_DEFAUT;
    var n = stockage.lire("niveau", "intermediaire");
    niveau.value = n === "debutant" || n === "avance" ? n : "intermediaire";
    active.checked = stockage.lire("iaActive", true) !== false;

    function masquer() { champCle.type = "password"; afficher.textContent = "Afficher"; }

    doc.getElementById("ia-enregistrer").addEventListener("click", function () {
      var v = champCle.value.trim();
      if (v) stockage.ecrire("cleApi", v);
      var m = modele.value.trim();
      stockage.ecrire("modeleIa", m || racine.Parle.IA.MODELE_DEFAUT);
      masquer();
      etatCle();
      info.textContent = v ? "Clé enregistrée sur cet appareil." : "Réglages enregistrés.";
    });
    afficher.addEventListener("click", function () {
      if (champCle.type === "password") { champCle.type = "text"; afficher.textContent = "Masquer"; }
      else masquer();
    });
    doc.getElementById("ia-supprimer").addEventListener("click", function () {
      stockage.effacer("cleApi");
      masquer();
      etatCle();
      info.textContent = "Clé supprimée de cet appareil.";
    });
    modele.addEventListener("change", function () {
      stockage.ecrire("modeleIa", modele.value.trim() || racine.Parle.IA.MODELE_DEFAUT);
    });
    niveau.addEventListener("change", function () { stockage.ecrire("niveau", niveau.value); });
    active.addEventListener("change", function () { stockage.ecrire("iaActive", active.checked); });

    var bouton = doc.getElementById("ia-tester");
    bouton.addEventListener("click", function () {
      var cle = champCle.value.trim() || stockage.lire("cleApi", "");
      if (!cle) { info.textContent = "Colle d'abord une clé."; return; }
      bouton.disabled = true;
      info.textContent = "Test en cours…";
      racine.Parle.IA.appeler({
        cle: cle,
        modele: modele.value.trim() || racine.Parle.IA.MODELE_DEFAUT,
        niveau: niveau.value,
        scenario: { ia: { role: "You are a friendly English tutor.", objectif: "Say hello." } },
        historique: [{ qui: "eleve", texte: "Hello!" }]
      }, function (u, o) { return racine.fetch(u, o); }).then(function () {
        info.textContent = "✅ La clé fonctionne";
      }, function (e) {
        info.textContent = (e && e.message) || "Échec du test.";
      }).then(function () { bouton.disabled = false; });
    });
  }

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

    montrerReglagesIa(doc, stockage);

    var resultat = doc.getElementById("reglage-compris");
    racine.Parle.Saisie.monter(doc.getElementById("reglage-saisie"), voix, function (texte) {
      resultat.textContent = "J'ai compris : " + texte;
    });
  }

  if (racine.document.readyState === "loading") racine.document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})(self);
