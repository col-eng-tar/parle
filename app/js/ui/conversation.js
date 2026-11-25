// Écrans Conversation et Bilan (statistiques simples) pour le mode hors-ligne.
(function (racine) {
  var doc = racine.document;
  var App = racine.Parle.App;
  var voix = null;
  var session = 0;      // change à chaque conversation : invalide les callbacks en retard
  var dernier = null;   // { scenario, dialogue } de la dernière conversation

  function el(tag, classe, texte) {
    var e = doc.createElement(tag);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }

  function vitesseChoisie() {
    try {
      var v = Number(racine.Parle.Stockage.creer(racine.localStorage).lire("vitesse", 0.9));
      if (v >= 0.6 && v <= 1.2) return v;
    } catch (e) { /* stockage indisponible */ }
    return 0.9;
  }

  function arreterVoix() {
    if (voix) voix.arreter();
    try { if (racine.speechSynthesis) racine.speechSynthesis.cancel(); } catch (e) { /* rien */ }
  }

  function demarrerConversation(sc) {
    var ma = ++session;
    var zone = doc.getElementById("conv-contenu");
    zone.textContent = "";
    arreterVoix();
    voix = racine.Parle.Voix.creer(racine, { vitesse: vitesseChoisie() });
    var dialogue = racine.Parle.Dialogue.creer(sc);
    var memoire = []; // corrections de la séance, pour le bilan
    dernier = { scenario: sc, dialogue: dialogue, corrections: function () { return memoire.slice(); } };
    doc.getElementById("conv-titre").textContent = sc.icone + " " + sc.titre;

    var fil = el("div", "fil");
    fil.setAttribute("role", "log");
    fil.setAttribute("aria-live", "polite");
    var barreAide = el("div", "conv-aide");
    var boutonAide = el("button", "bouton-aide", "💡 Aide");
    boutonAide.type = "button";
    var texteAide = el("p", "aide-texte");
    texteAide.hidden = true;
    barreAide.appendChild(boutonAide);
    barreAide.appendChild(texteAide);
    var conteneurSaisie = el("div", "conv-saisie");
    var zoneFin = el("div", "conv-fin");
    zoneFin.hidden = true;
    var boutonBilan = el("button", "bouton-bilan", "Voir mon bilan");
    boutonBilan.type = "button";
    boutonBilan.addEventListener("click", function () { App.aller("bilan"); });
    zoneFin.appendChild(boutonBilan);

    zone.appendChild(fil);
    zone.appendChild(barreAide);
    zone.appendChild(conteneurSaisie);
    zone.appendChild(zoneFin);

    var occupe = false;
    var termine = false;
    var niveauAide = 0;
    var champs = racine.Parle.Saisie.monter(conteneurSaisie, voix, function (texte) {
      if (occupe || termine || ma !== session) return;
      repondre(texte);
    });
    var envoyer = conteneurSaisie.querySelector(".saisie-envoyer");

    function activerSaisie(actif) {
      champs.micro.disabled = !actif;
      champs.champ.disabled = !actif;
      if (envoyer) envoyer.disabled = !actif;
    }

    function bulle(qui, texte) {
      var b = el("div", "bulle bulle-" + qui);
      b.appendChild(el("span", "bulle-texte", texte));
      if (qui === "tuteur") {
        var r = el("button", "bulle-ecouter", "🔊");
        r.type = "button";
        r.setAttribute("aria-label", "Réécouter le tuteur");
        r.addEventListener("click", function () { lire(texte); });
        b.appendChild(r);
      }
      fil.appendChild(b);
      if (b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
    }

    // Lit à voix haute ; le micro et le champ sont désactivés pendant ce temps.
    function lire(texte) {
      occupe = true;
      activerSaisie(false);
      var delai = new Promise(function (resolve) { setTimeout(resolve, 4000 + 90 * texte.length); });
      return Promise.race([voix.dire(texte), delai]).then(function () {
        if (ma !== session) return;
        occupe = false;
        if (!termine) activerSaisie(true);
      });
    }

    function montrerEtape() {
      niveauAide = 0;
      texteAide.hidden = true;
      texteAide.textContent = "";
    }

    function terminer() {
      termine = true;
      activerSaisie(false);
      conteneurSaisie.hidden = true;
      barreAide.hidden = true;
      zoneFin.hidden = false;
    }

    function carteCorrection(c) {
      var carte = el("div", "correction");
      var ligne = el("p", "correction-ligne");
      ligne.appendChild(el("del", "", c.original));
      ligne.appendChild(doc.createTextNode(" → "));
      ligne.appendChild(el("strong", "", c.corrige));
      carte.appendChild(ligne);
      carte.appendChild(el("p", "correction-expl", c.explication));
      fil.appendChild(carte);
    }

    function repondre(texte) {
      bulle("eleve", texte);
      try {
        racine.Parle.Correcteur.corriger(texte, racine.Parle.Regles).forEach(function (c) {
          memoire.push(c);
          carteCorrection(c);
        });
      } catch (e) { console.error(e); }
      var r;
      try { r = dialogue.repondre(texte); } catch (e) { console.error(e); return; }
      var dit = r.reaction + " " + r.tuteur;
      bulle("tuteur", dit);
      montrerEtape();
      if (r.fini) terminer();
      lire(dit);
    }

    boutonAide.addEventListener("click", function () {
      var e = dialogue.etapeCourante();
      if (!e || termine) return;
      if (niveauAide === 0) {
        texteAide.textContent = e.aide;
        texteAide.hidden = false;
        niveauAide = 1;
      } else {
        texteAide.textContent = e.aide + " — Exemple : « " + e.modele + " »";
        texteAide.hidden = false;
        niveauAide = 2;
      }
    });

    var debut = dialogue.demarrer();
    bulle("tuteur", debut.tuteur);
    if (dialogue.etapeCourante().fini) terminer();
    lire(debut.tuteur);
  }

  function afficherBilan() {
    var zone = doc.getElementById("bilan-contenu");
    if (!zone) return;
    zone.textContent = "";
    if (!dernier) { zone.appendChild(el("p", "vide", "Aucune conversation pour l'instant.")); return; }
    var s = dernier.dialogue.stats();
    zone.appendChild(el("p", "bilan-titre", dernier.scenario.icone + " " + dernier.scenario.titre));
    var liste = el("ul", "bilan-stats");
    [
      ["Répliques", s.repliques],
      ["Mots dits", s.mots],
      ["Réussites", s.reussites],
      ["Échecs", s.echecs],
      ["Corrections", dernier.corrections().length]
    ].forEach(function (p) {
      var li = el("li");
      li.appendChild(el("span", "", p[0] + " : "));
      li.appendChild(el("strong", "", String(p[1])));
      liste.appendChild(li);
    });
    zone.appendChild(liste);
  }

  App.surEcran(function (nom, params) {
    if (nom !== "conversation") arreterVoix();
    if (nom === "conversation") {
      var id = params.sc;
      App.scenarios.then(function (liste) {
        var sc = null;
        for (var i = 0; i < liste.length; i++) if (liste[i].id === id) sc = liste[i];
        if (App.parametres().sc !== id) return; // l'utilisateur est déjà parti
        if (!sc) { App.aller("accueil"); return; }
        demarrerConversation(sc);
      });
    } else if (nom === "bilan") {
      afficherBilan();
    }
  });
})(self);
