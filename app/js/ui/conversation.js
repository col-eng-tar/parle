// Écrans Conversation et Bilan : mode hors-ligne (script) ou mode IA (Claude), avec repli hors-ligne.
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

  // Réglages du tuteur IA. `actif` : clé enregistrée, interrupteur activé et connexion présente.
  function configIa() {
    var cfg = { cle: "", modele: racine.Parle.IA.MODELE_DEFAUT, niveau: "intermediaire", actif: false };
    try {
      var st = racine.Parle.Stockage.creer(racine.localStorage);
      cfg.cle = st.lire("cleApi", "") || "";
      cfg.modele = st.lire("modeleIa", cfg.modele) || cfg.modele;
      cfg.niveau = st.lire("niveau", cfg.niveau);
      var enLigne = !racine.navigator || racine.navigator.onLine !== false;
      cfg.actif = !!cfg.cle && st.lire("iaActive", true) !== false && enLigne;
    } catch (e) { /* stockage indisponible : hors-ligne */ }
    return cfg;
  }

  function arreterVoix() {
    if (voix) voix.arreter();
    try { if (racine.speechSynthesis) racine.speechSynthesis.cancel(); } catch (e) { /* rien */ }
  }

  // Dit un texte à 80 % de la vitesse choisie, puis remet la vitesse normale.
  function lentement(v, texte) {
    var normale = v.vitesse();
    v.definirVitesse(0.8 * vitesseChoisie());
    return v.dire(texte).then(function () { v.definirVitesse(normale); });
  }

  // Bouton « 🔁 Répéter » (exercice « Répète après moi »), partagé par la conversation et le bilan.
  // ctx : voix, valide(), peut(), verrouiller(), liberer(), manquants(liste).
  function repeterSur(parent, phrase, ctx) {
    var v = ctx.voix;
    if (!v.disponible().ecoute) return;
    var Pron = racine.Parle.Prononciation;
    var bouton = el("button", "repeter-bouton", "🔁 Répéter");
    bouton.type = "button";
    var panneau = el("div", "repeter-panneau");
    panneau.hidden = true;
    parent.appendChild(bouton);
    parent.appendChild(panneau);

    function montrer(r) {
      panneau.textContent = "";
      var p = el("p", "repeter-phrase");
      r.mots.forEach(function (w, i) {
        if (i) p.appendChild(doc.createTextNode(" "));
        var m = el("button", "repeter-mot" + (w.ok ? "" : " mal"), w.mot);
        m.type = "button";
        if (!w.ok) {
          m.setAttribute("aria-label", "Écouter le mot « " + w.mot + " »");
          m.addEventListener("click", function () { lentement(v, w.mot); });
        } else {
          m.disabled = true;
        }
        p.appendChild(m);
      });
      panneau.appendChild(p);
      panneau.appendChild(el("p", "repeter-score", r.score + " % — " + Pron.message(r.score)));
      panneau.appendChild(el("p", "repeter-note",
        "Basé sur ce que la reconnaissance vocale a compris, pas sur une analyse de l'accent."));
    }

    function fin() {
      bouton.disabled = false;
      ctx.liberer();
    }

    bouton.addEventListener("click", function () {
      if (!ctx.peut()) return;
      ctx.verrouiller();
      bouton.disabled = true;
      panneau.hidden = false;
      panneau.textContent = "Écoute la phrase…";
      lentement(v, phrase).then(function () {
        if (!ctx.valide()) return null;
        panneau.textContent = "À toi ! Répète la phrase…";
        return v.ecouter().then(function (res) {
          if (!ctx.valide()) return;
          var r = Pron.comparer(phrase, res.texte);
          ctx.manquants(r.manquants);
          montrer(r);
        });
      }).then(function () { if (ctx.valide()) fin(); }, function (e) {
        if (!ctx.valide()) return;
        panneau.textContent = (e && e.message) || "Problème de reconnaissance vocale.";
        fin();
      });
    });
  }

  function demarrerConversation(sc) {
    var ma = ++session;
    var zone = doc.getElementById("conv-contenu");
    zone.textContent = "";
    arreterVoix();
    voix = racine.Parle.Voix.creer(racine, { vitesse: vitesseChoisie() });
    var dialogue = racine.Parle.Dialogue.creer(sc);
    var memoire = []; // corrections de la séance, pour le bilan
    var aRetravailler = []; // mots mal reconnus à l'exercice « Répéter », sans doublons
    var journal = []; // { qui, texte } : la conversation complète, pour le bilan
    var t0 = Date.now();
    var cfg = configIa();
    var modeIa = cfg.actif && !!(sc.ia && sc.ia.premiereReplique);
    var compte = { repliques: 0, mots: 0 };
    dernier = {
      scenario: sc,
      dialogue: dialogue,
      mode: "hors-ligne", // passe à "ia" dès qu'une réponse de l'IA a été reçue
      stats: function () { return { repliques: compte.repliques, mots: compte.mots }; },
      seance: null, // la séance enregistrée à l'ouverture du bilan (une seule fois)
      fini: false,
      debut: t0,
      duree: 0,
      journal: journal,
      corrections: function () { return memoire.slice(); },
      motsARetravailler: function () { return aRetravailler.slice(); }
    };
    var cetteConv = dernier;
    var titre = doc.getElementById("conv-titre");
    titre.textContent = sc.icone + " " + sc.titre;
    var badge = el("span", "badge-mode");
    titre.appendChild(badge);
    function montrerBadge() {
      badge.textContent = modeIa ? "IA" : "Hors-ligne";
      badge.className = "badge-mode" + (modeIa ? " ia" : "");
    }
    montrerBadge();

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

    var boutonTerminer = el("button", "bouton-terminer", "Terminer");
    boutonTerminer.type = "button";
    boutonTerminer.hidden = true;
    boutonTerminer.addEventListener("click", function () { if (!termine && !occupe) terminer(); });

    zone.appendChild(fil);
    zone.appendChild(barreAide);
    zone.appendChild(conteneurSaisie);
    zone.appendChild(boutonTerminer);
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

    function bulle(qui, texte, modele) {
      journal.push({ qui: qui, texte: texte });
      var b = el("div", "bulle bulle-" + qui);
      b.appendChild(el("span", "bulle-texte", texte));
      if (qui === "tuteur") {
        var r = el("button", "bulle-ecouter", "🔊");
        r.type = "button";
        r.setAttribute("aria-label", "Réécouter le tuteur");
        r.addEventListener("click", function () { lire(texte); });
        b.appendChild(r);
        if (modele) ajouterRepetition(b, modele);
      }
      fil.appendChild(b);
      if (b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
    }

    // Exercice « Répète après moi » : n'avance pas le dialogue et n'est pas une réplique.
    var repetition = false;
    function ajouterRepetition(parent, phrase) {
      repeterSur(parent, phrase, {
        voix: voix,
        valide: function () { return ma === session; },
        peut: function () { return !repetition && !occupe && !termine; },
        verrouiller: function () { repetition = true; occupe = true; activerSaisie(false); },
        liberer: function () {
          repetition = false;
          occupe = false;
          if (!termine) activerSaisie(true);
        },
        manquants: function (liste) {
          liste.forEach(function (mot) {
            var vu = aRetravailler.some(function (x) { return x.toLowerCase() === mot.toLowerCase(); });
            if (!vu) aRetravailler.push(mot);
          });
        }
      });
    }

    // Lit à voix haute ; le micro et le champ sont désactivés pendant ce temps.
    function lire(texte) {
      occupe = true;
      activerSaisie(false);
      var delai = new Promise(function (resolve) { setTimeout(resolve, 4000 + 90 * texte.length); });
      return Promise.race([voix.dire(texte), delai]).then(function () {
        if (ma !== session || repetition) return;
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
      boutonTerminer.hidden = true;
      cetteConv.fini = true;
      cetteConv.duree = Math.max(0, Math.round((Date.now() - t0) / 1000));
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
      ajouterRepetition(carte, c.corrige);
      fil.appendChild(carte);
    }

    function compter(texte) {
      compte.repliques++;
      compte.mots += racine.Parle.Dialogue.normaliser(texte).split(" ").filter(Boolean).length;
    }

    // Mode IA : on envoie la réplique à Claude ; en cas d'erreur, on continue hors-ligne au début du script.
    function repondreIa(texte) {
      occupe = true;
      activerSaisie(false);
      bulle("eleve", texte);
      compter(texte);
      var horsLigne = [];
      try { horsLigne = racine.Parle.Correcteur.corriger(texte, racine.Parle.Regles); } catch (e) { console.error(e); }
      var attente = el("div", "bulle bulle-tuteur bulle-attente", "…");
      fil.appendChild(attente);
      if (attente.scrollIntoView) attente.scrollIntoView({ block: "nearest" });
      racine.Parle.IA.appeler({
        cle: cfg.cle, modele: cfg.modele, niveau: cfg.niveau, scenario: sc, historique: journal
      }, function (u, o) { return racine.fetch(u, o); }).then(function (r) {
        if (ma !== session) return;
        fil.removeChild(attente);
        cetteConv.mode = "ia";
        racine.Parle.IA.fusionnerCorrections(horsLigne, r.corrections).forEach(function (c) {
          memoire.push(c);
          carteCorrection(c);
        });
        bulle("tuteur", r.reponse);
        occupe = false;
        if (r.fini || compte.repliques >= 20) terminer();
        lire(r.reponse);
      }, function (e) {
        if (ma !== session) return;
        fil.removeChild(attente);
        horsLigne.forEach(function (c) { memoire.push(c); carteCorrection(c); });
        fil.appendChild(el("p", "message-ia", (e && e.message) || "L'IA est indisponible. Passage en mode hors-ligne."));
        modeIa = false;
        montrerBadge();
        boutonTerminer.hidden = true;
        barreAide.hidden = false;
        occupe = false;
        var d = dialogue.demarrer();
        bulle("tuteur", d.tuteur, dialogue.etapeCourante().fini ? null : dialogue.etapeCourante().modele);
        montrerEtape();
        if (dialogue.etapeCourante().fini) terminer();
        lire(d.tuteur);
      });
    }

    function repondre(texte) {
      if (modeIa) { repondreIa(texte); return; }
      compter(texte);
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
      bulle("tuteur", dit, r.fini ? null : dialogue.etapeCourante().modele);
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

    if (modeIa) {
      barreAide.hidden = true;
      boutonTerminer.hidden = false;
      bulle("tuteur", sc.ia.premiereReplique);
      lire(sc.ia.premiereReplique);
      return;
    }
    var debut = dialogue.demarrer();
    bulle("tuteur", debut.tuteur, dialogue.etapeCourante().fini ? null : dialogue.etapeCourante().modele);
    if (dialogue.etapeCourante().fini) terminer();
    lire(debut.tuteur);
  }

  function afficherBilan() {
    var zone = doc.getElementById("bilan-contenu");
    if (!zone) return;
    zone.textContent = "";
    var prog = App.progression;
    var d = dernier;
    var vue; // ce qu'on affiche : { titre, scenarioId, repliques, mots, secondes, corrections, mots à retravailler, journal }
    if (d) {
      var s = d.stats();
      vue = {
        titre: d.scenario.icone + " " + d.scenario.titre,
        scenarioId: d.scenario.id,
        repliques: s.repliques,
        mots: s.mots,
        secondes: d.fini ? d.duree : Math.max(0, Math.round((Date.now() - d.debut) / 1000)),
        corrections: d.corrections(),
        aRetravailler: d.motsARetravailler(),
        journal: d.journal
      };
      // Enregistrée une seule fois, et seulement si la conversation est allée au bout.
      if (d.fini && !d.seance && prog) {
        d.seance = prog.enregistrerSeance({
          scenarioId: d.scenario.id,
          mode: d.mode,
          repliques: s.repliques,
          mots: s.mots,
          corrections: vue.corrections,
          motsARetravailler: vue.aRetravailler,
          dureeSecondes: d.duree
        });
      }
    } else {
      // Page rechargée sur #bilan : on réaffiche la dernière séance enregistrée, sans en créer une autre.
      var derniere = prog && prog.seances()[0];
      if (!derniere) { zone.appendChild(el("p", "vide", "Aucune conversation pour l'instant.")); return; }
      vue = {
        titre: derniere.scenarioId,
        scenarioId: derniere.scenarioId,
        repliques: derniere.repliques,
        mots: derniere.mots,
        secondes: derniere.dureeSecondes,
        corrections: derniere.corrections || [],
        aRetravailler: derniere.motsARetravailler || [],
        journal: null
      };
      App.scenarios.then(function (liste) {
        liste.forEach(function (sc) {
          if (sc.id !== vue.titre) return;
          var t = zone.querySelector(".bilan-titre");
          if (t) t.textContent = sc.icone + " " + sc.titre;
        });
      });
    }

    zone.appendChild(el("p", "bilan-titre", vue.titre));
    var minutes = Math.round(vue.secondes / 60);
    var liste = el("ul", "bilan-stats");
    [
      ["Répliques", String(vue.repliques)],
      ["Mots dits", String(vue.mots)],
      ["Durée", minutes < 1 ? "moins d'1 min" : minutes + " min"]
    ].forEach(function (p) {
      var li = el("li");
      li.appendChild(el("span", "", p[0] + " : "));
      li.appendChild(el("strong", "", p[1]));
      liste.appendChild(li);
    });
    zone.appendChild(liste);

    var vBilan = (voix = voix || racine.Parle.Voix.creer(racine, { vitesse: vitesseChoisie() }));
    var enCours = false;
    var ctxBilan = {
      voix: vBilan,
      valide: function () { return racine.location.hash.indexOf("#bilan") === 0; },
      peut: function () { return !enCours; },
      verrouiller: function () { enCours = true; },
      liberer: function () { enCours = false; },
      manquants: function () { /* la séance est déjà enregistrée */ }
    };

    zone.appendChild(el("h3", "", "Tes corrections"));
    if (!vue.corrections.length) {
      zone.appendChild(el("p", "bilan-ok", "Aucune erreur repérée, bravo !"));
    } else {
      vue.corrections.forEach(function (c) {
        var carte = el("div", "correction");
        var ligne = el("p", "correction-ligne");
        ligne.appendChild(el("del", "", c.original));
        ligne.appendChild(doc.createTextNode(" → "));
        ligne.appendChild(el("strong", "", c.corrige));
        carte.appendChild(ligne);
        carte.appendChild(el("p", "correction-expl", c.explication));
        repeterSur(carte, c.corrige, ctxBilan);
        zone.appendChild(carte);
      });
    }

    if (vue.aRetravailler.length) {
      zone.appendChild(el("h3", "", "Mots à retravailler"));
      var pastilles = el("div", "pastilles");
      vue.aRetravailler.forEach(function (mot) {
        var b = el("button", "pastille", mot);
        b.type = "button";
        b.setAttribute("aria-label", "Écouter le mot « " + mot + " » lentement");
        b.addEventListener("click", function () { lentement(vBilan, mot); });
        pastilles.appendChild(b);
      });
      zone.appendChild(pastilles);
    }

    if (vue.journal && vue.journal.length) {
      var det = el("details", "bilan-conversation");
      det.appendChild(el("summary", "", "La conversation complète"));
      vue.journal.forEach(function (m) {
        det.appendChild(el("p", "bilan-ligne bilan-" + m.qui, (m.qui === "eleve" ? "Moi : " : "Tuteur : ") + m.texte));
      });
      zone.appendChild(det);
    }

    var actions = el("div", "bilan-actions");
    var rejouer = el("button", "bouton-bilan", "Rejouer ce scénario");
    rejouer.type = "button";
    rejouer.addEventListener("click", function () { App.aller("conversation", { sc: vue.scenarioId }); });
    var accueil = el("button", "", "Accueil");
    accueil.type = "button";
    accueil.addEventListener("click", function () { App.aller("accueil"); });
    actions.appendChild(rejouer);
    actions.appendChild(accueil);
    zone.appendChild(actions);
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
