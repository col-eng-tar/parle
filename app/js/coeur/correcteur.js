// Correcteur hors-ligne : applique les règles de Parle.Regles à une phrase de l'élève.
(function (racine) {
  function reglesParDefaut() {
    if (typeof require === "function" && typeof module !== "undefined") return require("./regles.js");
    return racine.Parle && racine.Parle.Regles;
  }

  // Construit le remplacement ($1, $2... ; table optionnelle par groupe).
  function developper(regle, m) {
    return regle.remplacement.replace(/\$(\d)/g, function (_, n) {
      var v = m[Number(n)] || "";
      var table = regle.correspondances && regle.correspondances[n];
      var cle = v.toLowerCase();
      if (table && Object.prototype.hasOwnProperty.call(table, cle)) v = table[cle];
      return v;
    });
  }

  function majusculeSiBesoin(original, corrige) {
    var a = original.charAt(0), b = corrige.charAt(0);
    if (a !== a.toLowerCase() && b === b.toLowerCase() && b !== b.toUpperCase()) return b.toUpperCase() + corrige.slice(1);
    return corrige;
  }

  function corrigerPhrase(texte, regles) {
    texte = typeof texte === "string" ? texte : "";
    regles = regles || reglesParDefaut() || [];
    var trouves = [];
    regles.forEach(function (regle, ordre) {
      var drapeaux = regle.drapeaux || "gi";
      if (drapeaux.indexOf("g") === -1) drapeaux += "g";
      var re = new RegExp(regle.motif, drapeaux);
      var m;
      while ((m = re.exec(texte)) !== null) {
        if (m[0] === "") { re.lastIndex++; continue; }
        trouves.push({ debut: m.index, fin: m.index + m[0].length, ordre: ordre,
          regle: regle.id, original: m[0], corrige: majusculeSiBesoin(m[0], developper(regle, m)),
          explication: regle.explication });
      }
    });
    trouves.sort(function (a, b) { return a.debut - b.debut || a.ordre - b.ordre; });
    var retenus = [], finPrecedente = 0;
    trouves.forEach(function (t) {
      if (t.debut < finPrecedente) return; // chevauche une correction déjà retenue
      retenus.push(t);
      finPrecedente = t.fin;
    });
    var phrase = "", curseur = 0;
    retenus.forEach(function (t) { phrase += texte.slice(curseur, t.debut) + t.corrige; curseur = t.fin; });
    phrase += texte.slice(curseur);
    var vus = {}, corrections = [];
    retenus.forEach(function (t) {
      if (vus[t.regle]) return;
      vus[t.regle] = true;
      corrections.push({ regle: t.regle, original: t.original, corrige: t.corrige, explication: t.explication });
    });
    return { corrections: corrections, phraseCorrigee: phrase };
  }

  function corriger(texte, regles) { return corrigerPhrase(texte, regles).corrections; }

  var Correcteur = { corriger: corriger, corrigerPhrase: corrigerPhrase };
  if (typeof module !== "undefined" && module.exports) module.exports = Correcteur;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Correcteur = Correcteur; }
})(typeof self !== "undefined" ? self : this);
