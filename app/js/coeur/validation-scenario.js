// Validateur de scénarios : vérifie le format décrit dans docs/FORMAT-SCENARIO.md.
(function (racine) {
  var NIVEAUX = ["debutant", "intermediaire", "avance"];

  function chargerDialogue() {
    if (typeof module !== "undefined" && module.exports && typeof require === "function") return require("./dialogue.js");
    return racine.Parle.Dialogue;
  }

  function texteNonVide(v) { return typeof v === "string" && v.trim() !== ""; }

  function trouverFonctions(valeur, chemin, sortie) {
    if (typeof valeur === "function") { sortie.push(chemin); return; }
    if (valeur && typeof valeur === "object") {
      Object.keys(valeur).forEach(function (k) { trouverFonctions(valeur[k], chemin + "." + k, sortie); });
    }
  }

  function valider(s, autresIds) {
    var Dialogue = chargerDialogue();
    var erreurs = [];
    var id = s && typeof s.id === "string" && s.id ? s.id : "(sans id)";
    function err(etape, msg) { erreurs.push("[" + id + "]" + (etape ? " étape " + etape : "") + " : " + msg); }
    function bilan() { return { ok: erreurs.length === 0, erreurs: erreurs }; }

    if (!s || typeof s !== "object") { err("", "le scénario n'est pas un objet"); return bilan(); }

    var fonctions = [];
    trouverFonctions(s, "scenario", fonctions);
    fonctions.forEach(function (c) { err("", "valeur de type fonction interdite (" + c + ")"); });

    ["id", "titre", "description", "niveau", "icone"].forEach(function (c) {
      if (!texteNonVide(s[c])) err("", "champ obligatoire manquant ou vide : " + c);
    });
    if (texteNonVide(s.id)) {
      if (!/^sc-[a-z0-9-]+$/.test(s.id)) err("", "id invalide (attendu sc-<lettres minuscules, chiffres, tirets>)");
      if (Array.isArray(autresIds) && autresIds.indexOf(s.id) !== -1) err("", "id déjà utilisé par un autre scénario");
    }
    if (texteNonVide(s.niveau) && NIVEAUX.indexOf(s.niveau) === -1) {
      err("", "niveau inconnu « " + s.niveau + " » (attendu : " + NIVEAUX.join(", ") + ")");
    }

    var ia = s.ia;
    if (!ia || typeof ia !== "object") err("", "champ obligatoire manquant : ia");
    else ["role", "objectif", "premiereReplique"].forEach(function (c) {
      if (!texteNonVide(ia[c])) err("", "champ obligatoire manquant ou vide : ia." + c);
    });

    if (s.vocabulaire !== undefined) {
      if (!Array.isArray(s.vocabulaire)) err("", "vocabulaire doit être une liste de { en, fr }");
      else s.vocabulaire.forEach(function (v, i) {
        if (!v || !texteNonVide(v.en) || !texteNonVide(v.fr)) err("", "vocabulaire[" + i + "] doit avoir en et fr non vides");
      });
    }

    var script = s.script;
    if (!script || typeof script !== "object") { err("", "champ obligatoire manquant : script"); return bilan(); }
    var etapes = script.etapes;
    if (!etapes || typeof etapes !== "object" || Array.isArray(etapes) || Object.keys(etapes).length === 0) {
      err("", "champ obligatoire manquant ou vide : script.etapes");
      return bilan();
    }
    if (!texteNonVide(script.debut)) { err("", "champ obligatoire manquant : script.debut"); return bilan(); }
    if (!Object.prototype.hasOwnProperty.call(etapes, script.debut)) {
      err("", "script.debut désigne une étape inconnue : " + script.debut);
      return bilan();
    }

    Object.keys(etapes).forEach(function (nom) {
      var e = etapes[nom];
      if (!e || typeof e !== "object") { err(nom, "l'étape doit être un objet"); return; }
      if (!texteNonVide(e.tuteur)) err(nom, "tuteur manquant ou vide");
      if (e.fin !== undefined && typeof e.fin !== "boolean") err(nom, "fin doit être true ou false");
      if (e.fin === true) {
        if (e.attentes !== undefined) err(nom, "une étape de fin ne doit pas avoir d'attentes");
        return;
      }
      ["aide", "modele", "sinon"].forEach(function (c) {
        if (!texteNonVide(e[c])) err(nom, c + " manquant ou vide");
      });
      if (!Array.isArray(e.attentes) || e.attentes.length === 0) { err(nom, "au moins une attente est requise"); return; }
      e.attentes.forEach(function (a, i) {
        var p = "attentes[" + i + "]";
        if (!a || typeof a !== "object") { err(nom, p + " doit être un objet"); return; }
        if (!Array.isArray(a.motsCles) || !a.motsCles.some(texteNonVide)) err(nom, p + " : au moins un mot-clé non vide est requis");
        else if (a.motsCles.some(function (m) { return typeof m !== "string"; })) err(nom, p + " : motsCles doit contenir uniquement des textes");
        if (!texteNonVide(a.reaction)) err(nom, p + " : reaction manquante ou vide");
        if (!texteNonVide(a.suite)) err(nom, p + " : suite manquante");
        else if (!Object.prototype.hasOwnProperty.call(etapes, a.suite)) err(nom, p + " : suite inconnue « " + a.suite + " »");
      });
      if (texteNonVide(e.modele) && Dialogue.correspond(e.attentes, e.modele) === -1) {
        err(nom, "le modele « " + e.modele + " » ne déclenche aucune attente");
      }
    });

    // Atteignabilité depuis script.debut
    var vus = {};
    var pile = [script.debut];
    while (pile.length) {
      var n = pile.pop();
      if (vus[n] || !etapes[n]) continue;
      vus[n] = true;
      var att = etapes[n].attentes;
      if (Array.isArray(att)) att.forEach(function (a) { if (a && typeof a.suite === "string") pile.push(a.suite); });
    }
    var nomsFin = Object.keys(etapes).filter(function (k) { return etapes[k] && etapes[k].fin === true; });
    if (nomsFin.length === 0) err("", "aucune étape n'a fin: true");
    else if (!nomsFin.some(function (k) { return vus[k]; })) err("", "aucune étape de fin n'est atteignable depuis « " + script.debut + " »");
    Object.keys(etapes).forEach(function (k) { if (!vus[k]) err(k, "étape inatteignable depuis « " + script.debut + " »"); });

    return bilan();
  }

  var ValidationScenario = { NIVEAUX: NIVEAUX, valider: valider };

  if (typeof module !== "undefined" && module.exports) module.exports = ValidationScenario;
  else { racine.Parle = racine.Parle || {}; racine.Parle.ValidationScenario = ValidationScenario; }
})(typeof self !== "undefined" ? self : this);
