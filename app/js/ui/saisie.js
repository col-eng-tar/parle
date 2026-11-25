// Composant de saisie : gros bouton micro + champ texte de repli.
(function (racine) {
  var Saisie = {
    monter: function (conteneur, voix, surTexte) {
      var doc = conteneur.ownerDocument;
      function el(tag, classe, texte) {
        var e = doc.createElement(tag);
        if (classe) e.className = classe;
        if (texte) e.textContent = texte;
        return e;
      }
      var ecoute = voix.disponible().ecoute;
      var boite = el("div", "saisie");

      var micro = el("button", "saisie-micro", "🎤");
      micro.type = "button";
      micro.setAttribute("aria-label", "Parler");
      var ecrire = el("button", "saisie-ecrire", "⌨️ Écrire");
      ecrire.type = "button";
      var message = el("p", "saisie-erreur");
      message.setAttribute("role", "status");

      var ligne = el("div", "saisie-texte");
      var champ = el("input");
      champ.type = "text";
      champ.setAttribute("aria-label", "Ta réponse en anglais");
      champ.setAttribute("lang", "en");
      champ.autocomplete = "off";
      var envoyer = el("button", "saisie-envoyer", "Envoyer");
      envoyer.type = "button";
      ligne.appendChild(champ);
      ligne.appendChild(envoyer);

      function ouvrirChamp() { ligne.hidden = false; }
      ligne.hidden = ecoute; // sans micro : champ déjà ouvert

      if (ecoute) { boite.appendChild(micro); boite.appendChild(ecrire); }
      boite.appendChild(message);
      boite.appendChild(ligne);
      conteneur.appendChild(boite);

      function livrer(texte, infos) {
        texte = String(texte || "").trim();
        if (texte) surTexte(texte, infos);
      }

      function etatMicro(actif) {
        micro.classList.toggle("ecoute", actif);
        micro.setAttribute("aria-label", actif ? "J'écoute…" : "Parler");
        micro.setAttribute("aria-pressed", actif ? "true" : "false");
      }

      micro.addEventListener("click", function () {
        if (voix.enEcoute()) { voix.arreter(); return; }
        message.textContent = "";
        etatMicro(true);
        voix.ecouter().then(function (r) {
          etatMicro(false);
          livrer(r.texte, { source: "voix", confiance: r.confiance });
        }, function (e) {
          etatMicro(false);
          message.textContent = (e && e.message) || "Problème de reconnaissance vocale.";
          if (e && (e.code === "micro-refuse" || e.code === "indisponible")) ouvrirChamp();
        });
      });

      ecrire.addEventListener("click", function () { ouvrirChamp(); champ.focus(); });

      function envoi() {
        var t = champ.value;
        champ.value = "";
        livrer(t, { source: "clavier", confiance: 1 });
      }
      envoyer.addEventListener("click", envoi);
      champ.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); envoi(); }
      });

      return { micro: micro, champ: champ };
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Saisie;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Saisie = Saisie; }
})(typeof self !== "undefined" ? self : this);
