// Micro (reconnaissance vocale) et voix du tuteur (synthèse), via la Web Speech API.
// Tout passe par l'objet `fenetre` (window ou faux objet de test).
(function (racine) {
  var MESSAGES = {
    "micro-refuse": "Autorise le micro dans les réglages du navigateur.",
    "rien-entendu": "Je n'ai rien entendu, réessaie.",
    "pas-de-reseau": "La reconnaissance vocale a besoin d'Internet. Tu peux écrire ta réponse.",
    "indisponible": "Ton navigateur ne reconnaît pas la voix : écris ta réponse."
  };

  function erreur(code, detail) {
    var message = MESSAGES[code];
    if (!message) message = "Problème de reconnaissance vocale (" + detail + ").";
    return { code: code, message: message };
  }

  function traduire(codeOrigine) {
    if (codeOrigine === "not-allowed" || codeOrigine === "service-not-allowed") return erreur("micro-refuse");
    if (codeOrigine === "no-speech") return erreur("rien-entendu");
    if (codeOrigine === "network") return erreur("pas-de-reseau");
    return erreur("autre", codeOrigine);
  }

  function nettoyer(t) {
    return String(t || "").replace(/\s+/g, " ").trim();
  }

  var Voix = {
    MESSAGES: MESSAGES,
    creer: function (fenetre, options) {
      options = options || {};
      var langue = options.langue || "en-US";
      var vitesse = typeof options.vitesse === "number" ? options.vitesse : 0.9;
      var reco = null;

      function Reconnaissance() {
        return fenetre.SpeechRecognition || fenetre.webkitSpeechRecognition;
      }

      function disponible() {
        var recherche = (fenetre.location && fenetre.location.search) || "";
        var clavier = /[?&]clavier=1(&|$)/.test(recherche);
        return {
          ecoute: !clavier && !!Reconnaissance(),
          parole: !!fenetre.speechSynthesis
        };
      }

      function ecouter() {
        return new Promise(function (resolve, reject) {
          var Classe = Reconnaissance();
          if (!Classe) { reject(erreur("indisponible")); return; }
          var r = new Classe();
          var fini = false;
          function conclure(ok, valeur) {
            if (fini) return;
            fini = true;
            if (reco === r) reco = null;
            if (ok) resolve(valeur); else reject(valeur);
          }
          r.lang = langue;
          r.continuous = false;
          r.interimResults = false;
          r.maxAlternatives = 1;
          r.onresult = function (ev) {
            var texte = "", confiance = 0;
            try {
              var alt = ev.results[ev.results.length - 1][0];
              texte = nettoyer(alt.transcript);
              confiance = typeof alt.confidence === "number" ? alt.confidence : 0;
            } catch (e) { /* résultat vide */ }
            if (texte) conclure(true, { texte: texte, confiance: confiance });
            else conclure(false, erreur("rien-entendu"));
          };
          r.onerror = function (ev) { conclure(false, traduire(ev && ev.error)); };
          r.onend = function () { conclure(false, erreur("rien-entendu")); };
          reco = r;
          try { r.start(); } catch (e) { conclure(false, erreur("autre", String(e && e.message || e))); }
        });
      }

      function arreter() {
        if (reco) { try { reco.stop(); } catch (e) { /* déjà arrêtée */ } }
      }

      function choisirVoix() {
        var voix = [];
        try { voix = fenetre.speechSynthesis.getVoices() || []; } catch (e) { /* aucune */ }
        var en = [];
        for (var i = 0; i < voix.length; i++) {
          if (/^en/i.test(voix[i].lang || "")) en.push(voix[i]);
        }
        for (var j = 0; j < en.length; j++) {
          if ((en[j].lang || "").replace("_", "-").toLowerCase() === "en-us") return en[j];
        }
        return en[0] || null;
      }

      function dire(texte) {
        return new Promise(function (resolve) {
          if (!fenetre.speechSynthesis) { resolve(); return; }
          var synth = fenetre.speechSynthesis;
          var Enonce = fenetre.SpeechSynthesisUtterance;
          var u = Enonce ? new Enonce(texte) : { text: texte };
          u.lang = langue;
          u.rate = vitesse;
          var v = choisirVoix();
          if (v) { u.voice = v; u.lang = v.lang; }
          u.onend = function () { resolve(); };
          u.onerror = function () { resolve(); };
          try { synth.cancel(); synth.speak(u); } catch (e) { resolve(); }
        });
      }

      return {
        disponible: disponible,
        ecouter: ecouter,
        arreter: arreter,
        dire: dire,
        enEcoute: function () { return reco !== null; },
        definirVitesse: function (v) { if (typeof v === "number" && v > 0) vitesse = v; },
        vitesse: function () { return vitesse; }
      };
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Voix;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Voix = Voix; }
})(typeof self !== "undefined" ? self : this);
