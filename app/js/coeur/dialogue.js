// Moteur de dialogue hors-ligne : suit un script de scénario étape par étape.
(function (racine) {
  var ECHECS_MAX = 3;

  function normaliser(texte) {
    var t = String(texte == null ? "" : texte).toLowerCase();
    t = t.replace(/[‘’‛ʼ`´]/g, "'");
    t = t.replace(/[^\p{L}\p{N}'\s]/gu, " ");
    t = t.replace(/(^|\s)'+/g, "$1").replace(/'+(?=\s|$)/g, "");
    return t.replace(/\s+/g, " ").trim();
  }

  var NEGATIONS = {
    "don't": "do not", "doesn't": "does not", "didn't": "did not",
    "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
    "haven't": "have not", "hasn't": "has not", "hadn't": "had not",
    "couldn't": "could not", "shouldn't": "should not", "wouldn't": "would not",
    "mustn't": "must not", "needn't": "need not", "mightn't": "might not",
    "won't": "will not", "shan't": "shall not", "can't": "cannot"
  };

  // Forme canonique des négations (texte déjà passé par normaliser) : forme longue,
  // sauf can't / cannot / can not qui deviennent le seul mot "cannot" (donc "i can"
  // ne correspond pas à "I can't"). Conséquence acceptée : un mot-clé qui finit par un
  // auxiliaire correspond aussi à sa négation ("i do" correspond à "I don't", "i will" à "I won't").
  function normaliserNegations(texte) {
    var mots = String(texte == null ? "" : texte).split(" ").filter(Boolean);
    var sortie = [];
    for (var i = 0; i < mots.length; i++) {
      var m = mots[i];
      if (m === "can" && mots[i + 1] === "not") { sortie.push("cannot"); i++; }
      else if (Object.prototype.hasOwnProperty.call(NEGATIONS, m)) sortie.push(NEGATIONS[m]);
      else sortie.push(m);
    }
    return sortie.join(" ");
  }

  // Un mot-clé correspond s'il apparaît en mots entiers dans la réponse.
  function contient(reponseNormalisee, motCle) {
    var mk = normaliserNegations(normaliser(motCle));
    if (!mk) return false;
    return (" " + reponseNormalisee + " ").indexOf(" " + mk + " ") !== -1;
  }

  // Renvoie l'indice de la première attente déclenchée, ou -1.
  function correspond(attentes, texte) {
    var rep = normaliserNegations(normaliser(texte));
    if (!Array.isArray(attentes)) return -1;
    for (var i = 0; i < attentes.length; i++) {
      var mots = attentes[i] && attentes[i].motsCles;
      if (!Array.isArray(mots)) continue;
      for (var j = 0; j < mots.length; j++) {
        if (typeof mots[j] === "string" && contient(rep, mots[j])) return i;
      }
    }
    return -1;
  }

  function creer(scenario) {
    var etapes = scenario.script.etapes;
    var courante = null;
    var echecsEtape = 0;
    var hist = [];
    var st = { repliques: 0, mots: 0, reussites: 0, echecs: 0 };

    function etape() { return etapes[courante]; }
    function fini() { return courante !== null && !!etape().fin; }

    function demarrer() {
      if (courante === null) {
        courante = scenario.script.debut;
        echecsEtape = 0;
        hist.push({ qui: "tuteur", texte: etape().tuteur, etape: courante });
      }
      var e = etape();
      return { tuteur: e.tuteur, aide: e.aide, etape: courante };
    }

    function repondre(texte) {
      if (courante === null) throw new Error("Dialogue non démarré : appeler demarrer() d'abord.");
      if (fini()) throw new Error("La conversation est terminée.");
      var avant = courante;
      var e = etape();
      var brut = String(texte == null ? "" : texte);
      var reaction, reussi;

      hist.push({ qui: "eleve", texte: brut, etape: avant });
      st.repliques++;
      st.mots += normaliser(brut).split(" ").filter(Boolean).length;

      var i = correspond(e.attentes, brut);
      if (i !== -1) {
        reaction = e.attentes[i].reaction;
        courante = e.attentes[i].suite;
        echecsEtape = 0;
        reussi = true;
        st.reussites++;
      } else {
        st.echecs++;
        reussi = false;
        echecsEtape++;
        if (echecsEtape >= ECHECS_MAX) {
          reaction = "Let's move on. A good answer was: \"" + e.modele + "\"";
          courante = e.attentes[0].suite;
          echecsEtape = 0;
        } else {
          reaction = e.sinon;
        }
      }

      var n = etape();
      hist.push({ qui: "tuteur", texte: reaction + " " + n.tuteur, etape: courante });
      return {
        reaction: reaction,
        tuteur: n.tuteur,
        aide: n.aide,
        etape: courante,
        fini: !!n.fin,
        reussi: reussi
      };
    }

    return {
      demarrer: demarrer,
      repondre: repondre,
      historique: function () { return hist.map(function (h) { return { qui: h.qui, texte: h.texte, etape: h.etape }; }); },
      stats: function () { return { repliques: st.repliques, mots: st.mots, reussites: st.reussites, echecs: st.echecs }; },
      etapeCourante: function () {
        if (courante === null) return null;
        var e = etape();
        return { etape: courante, tuteur: e.tuteur, aide: e.aide, modele: e.modele, fini: !!e.fin };
      }
    };
  }

  var Dialogue = { ECHECS_MAX: ECHECS_MAX, normaliser: normaliser, normaliserNegations: normaliserNegations, correspond: correspond, creer: creer };

  if (typeof module !== "undefined" && module.exports) module.exports = Dialogue;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Dialogue = Dialogue; }
})(typeof self !== "undefined" ? self : this);
