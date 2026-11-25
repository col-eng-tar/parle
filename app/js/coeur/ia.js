// Mode IA : construit la requête vers l'API Claude, lit la réponse et gère les erreurs.
// Logique pure : le `fetch` est passé en paramètre. Ne jamais journaliser la clé ni la requête.
(function (racine) {
  var URL_API = "https://api.anthropic.com/v1/messages";
  var MODELE_DEFAUT = "claude-haiku-5-5";
  var MAX_MESSAGES = 20;
  var DELAI_MS = 20000;
  // Volontairement 1500 et non 400 (écart au rd) : la réflexion adaptative de certains modèles (dont
  // claude-haiku-5-5) est comptée dans max_tokens et pouvait couper la réponse. On n'envoie ni `thinking`
  // ni `output_config.effort` : le champ « Modèle » est libre et d'autres modèles refusent ces paramètres.
  var MAX_TOKENS = 1500;
  var OUVERTURE = "(The learner opens the app and is ready to talk.)";

  var NIVEAUX = {
    debutant: "beginner (A1-A2): very simple words, short sentences",
    intermediaire: "intermediate (B1)",
    avance: "advanced (B2-C1)"
  };

  var MESSAGES = {
    "cle-refusee": "Clé API refusée. Vérifie-la dans les réglages.",
    "trop-de-demandes": "Trop de demandes ou crédit épuisé. Passage en mode hors-ligne.",
    "credit": "Crédit API épuisé. Passage en mode hors-ligne.",
    "reseau": "Pas de connexion à l'IA. Passage en mode hors-ligne.",
    "reponse-incomplete": "L'IA n'a pas pu terminer sa réponse. Je continue en hors-ligne.",
    "requete": "L'IA a refusé la requête (vérifie le modèle dans les réglages). Passage en mode hors-ligne."
  };

  function erreur(code) { return { code: code, message: MESSAGES[code] }; }

  function construireSysteme(scenario, niveau) {
    var ia = (scenario && scenario.ia) || {};
    var n = NIVEAUX[niveau] || NIVEAUX.intermediaire;
    return [
      ia.role || "You are a friendly English conversation partner.",
      "Goal of the conversation: " + (ia.objectif || "Have a short, natural conversation."),
      "The learner's level is " + n + ".",
      "Reply in English in 1 to 3 short sentences, then ask one question to keep the conversation going. Stay in role. The learner is a French speaker.",
      "Output ONLY a JSON object, with no text before or after it, in this exact format: " +
        "{\"reponse\": \"...\", \"corrections\": [{\"original\": \"...\", \"corrige\": \"...\", \"explication\": \"...\"}], \"fini\": false}.",
      "\"reponse\" is what you say to the learner, in English. " +
        "\"corrections\" lists the mistakes in the learner's LAST message only (an empty list if there are none): " +
        "\"original\" is what they said, \"corrige\" is the corrected version, and \"explication\" is a one-sentence explanation written in French. " +
        "Set \"fini\" to true when the goal is reached or after about twenty exchanges, otherwise false."
    ].join("\n");
  }

  // historique : [{ qui: "tuteur" | "eleve", texte }]. Au plus 20 messages, le premier est toujours `user`.
  function construireMessages(historique) {
    var liste = (historique || []).filter(function (m) { return m && typeof m.texte === "string" && m.texte.trim(); })
      .map(function (m) { return { role: m.qui === "tuteur" ? "assistant" : "user", content: m.texte }; });
    liste = liste.slice(-MAX_MESSAGES);
    if (liste.length && liste[0].role === "assistant") {
      if (liste.length < MAX_MESSAGES) liste.unshift({ role: "user", content: OUVERTURE });
      else liste.shift();
    }
    if (!liste.length) liste.push({ role: "user", content: OUVERTURE });
    return liste;
  }

  function construireRequete(p) {
    return {
      url: URL_API,
      options: {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": p.cle,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: p.modele || MODELE_DEFAUT,
          max_tokens: MAX_TOKENS,
          system: construireSysteme(p.scenario, p.niveau),
          messages: construireMessages(p.historique)
        })
      }
    };
  }

  function texteDe(json) {
    var blocs = (json && Array.isArray(json.content)) ? json.content : [];
    return blocs.filter(function (b) { return b && b.type === "text" && typeof b.text === "string"; })
      .map(function (b) { return b.text; }).join("");
  }

  // Renvoie { r: { reponse, corrections, fini }, jsonValide }.
  function analyser(json) {
    var texte = texteDe(json);
    var debut = texte.indexOf("{");
    var fin = texte.lastIndexOf("}");
    if (debut !== -1 && fin > debut) {
      try {
        var o = JSON.parse(texte.slice(debut, fin + 1));
        if (o && typeof o.reponse === "string") {
          var corrections = (Array.isArray(o.corrections) ? o.corrections : []).filter(function (c) {
            return c && typeof c.original === "string" && c.original.trim() &&
              typeof c.corrige === "string" && c.corrige.trim();
          }).map(function (c) {
            return { original: c.original, corrige: c.corrige, explication: typeof c.explication === "string" ? c.explication : "" };
          });
          return { r: { reponse: o.reponse, corrections: corrections, fini: o.fini === true }, jsonValide: true };
        }
      } catch (e) { /* pas du JSON : on retombe sur le texte brut */ }
    }
    return { r: { reponse: texte, corrections: [], fini: false }, jsonValide: false };
  }

  function lireReponse(json) { return analyser(json).r; }

  // Un texte qui ressemble à du JSON (cassé ou tronqué) ne doit jamais être affiché ni lu à voix haute.
  function ressembleAJson(texte) { return /^\s*[{\[]/.test(texte) || /"reponse"/.test(texte); }

  // Corrections du correcteur hors-ligne d'abord, puis celles de l'IA, sans doublon (même `corrige` en minuscules).
  function fusionnerCorrections(horsLigne, ia) {
    var vus = {};
    var sortie = [];
    (horsLigne || []).concat(ia || []).forEach(function (c) {
      var k = String(c.corrige).toLowerCase().trim();
      if (vus[k]) return;
      vus[k] = true;
      sortie.push(c);
    });
    return sortie;
  }

  function messageErreurApi(json) {
    return (json && json.error && typeof json.error.message === "string") ? json.error.message : "";
  }

  // params : voir construireRequete, plus delaiMs (20 s par défaut). Rejette { code, message }.
  function appeler(params, fetchFn) {
    var req = construireRequete(params);
    var delai = params.delaiMs || DELAI_MS;
    var controleur = typeof AbortController !== "undefined" ? new AbortController() : null;
    var options = Object.assign({}, req.options);
    if (controleur) options.signal = controleur.signal;
    var minuterie;
    var attente = new Promise(function (resolve, reject) {
      minuterie = setTimeout(function () {
        if (controleur) { try { controleur.abort(); } catch (e) { /* rien */ } }
        reject(erreur("reseau"));
      }, delai);
    });
    var appel = Promise.resolve().then(function () { return fetchFn(req.url, options); }).then(function (rep) {
      if (rep.ok) {
        return rep.json().then(function (json) {
          var a = analyser(json);
          var r = a.r;
          if (!r.reponse.trim()) throw erreur("reponse-incomplete");
          if (!a.jsonValide && ((json && json.stop_reason === "max_tokens") || ressembleAJson(r.reponse))) {
            throw erreur("reponse-incomplete");
          }
          return r;
        }, function () { throw erreur("reseau"); });
      }
      return Promise.resolve().then(function () { return rep.json(); }).catch(function () { return null; }).then(function (json) {
        var s = rep.status;
        if (s === 401) throw erreur("cle-refusee");
        if (s === 429) throw erreur("trop-de-demandes");
        if (s === 400 && /credit/i.test(messageErreurApi(json))) throw erreur("credit");
        if (s >= 500) throw erreur("reseau");
        throw erreur("requete");
      });
    }).catch(function (e) {
      if (e && e.code && MESSAGES[e.code]) throw e;
      throw erreur("reseau");
    });
    return Promise.race([appel, attente]).then(function (r) { clearTimeout(minuterie); return r; },
      function (e) { clearTimeout(minuterie); throw e; });
  }

  var IA = {
    URL: URL_API,
    MODELE_DEFAUT: MODELE_DEFAUT,
    MAX_MESSAGES: MAX_MESSAGES,
    MAX_TOKENS: MAX_TOKENS,
    DELAI_MS: DELAI_MS,
    construireRequete: construireRequete,
    lireReponse: lireReponse,
    fusionnerCorrections: fusionnerCorrections,
    appeler: appeler
  };

  if (typeof module !== "undefined" && module.exports) module.exports = IA;
  else { racine.Parle = racine.Parle || {}; racine.Parle.IA = IA; }
})(typeof self !== "undefined" ? self : this);
