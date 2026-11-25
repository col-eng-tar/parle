// Comparaison « phrase attendue / phrase comprise par la reconnaissance vocale ».
// Ce n'est pas une analyse de l'accent : on regarde seulement quels mots ont été reconnus.
(function (racine) {
  var CONTRACTIONS = {
    "i'm": ["i", "am"], "you're": ["you", "are"], "it's": ["it", "is"], "don't": ["do", "not"],
    "can't": ["cannot"], "i've": ["i", "have"], "that's": ["that", "is"], "we're": ["we", "are"],
    "they're": ["they", "are"], "isn't": ["is", "not"]
  };
  var NOMBRES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

  function normaliser(t) {
    if (typeof require === "function" && typeof module !== "undefined") return require("./dialogue.js").normaliser(t);
    return racine.Parle.Dialogue.normaliser(t);
  }

  // Un mot normalisé -> liste de mots simples (contraction développée, chiffres en lettres).
  function parties(mot) {
    if (CONTRACTIONS[mot]) return CONTRACTIONS[mot].slice();
    if (/^\d+$/.test(mot) && String(Number(mot)) === mot && Number(mot) <= 20) return [NOMBRES[Number(mot)]];
    return [mot];
  }

  // Les deux mots diffèrent-ils d'une seule lettre (ajout, retrait ou remplacement) ?
  function uneLettre(a, b) {
    var d = a.length - b.length;
    if (d > 1 || d < -1) return false;
    var i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    if (d === 0) return a.slice(i + 1) === b.slice(i + 1);
    if (d === 1) return a.slice(i + 1) === b.slice(i);
    return a.slice(i) === b.slice(i + 1);
  }

  // `attendu` doit avoir au moins 5 lettres pour la tolérance d'une lettre.
  function egaux(attendu, entendu) {
    return attendu === entendu || (attendu.length >= 5 && uneLettre(attendu, entendu));
  }

  function comparer(attendu, entendu) {
    var origine = String(attendu == null ? "" : attendu).split(/\s+/);
    var mots = [], jetons = [], proprio = [];
    origine.forEach(function (brut) {
      var n = normaliser(brut);
      if (!n) return;
      var idx = mots.length;
      mots.push({ mot: brut.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") || brut, ok: true });
      parties(n).forEach(function (p) { jetons.push(p); proprio.push(idx); });
    });
    var ecoute = [];
    normaliser(entendu).split(" ").filter(Boolean).forEach(function (m) {
      parties(m).forEach(function (p) { ecoute.push(p); });
    });

    // Plus longue sous-séquence commune (programmation dynamique).
    var n = jetons.length, m = ecoute.length, i, j;
    var t = [];
    for (i = 0; i <= n; i++) { t.push([]); for (j = 0; j <= m; j++) t[i].push(0); }
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        t[i][j] = egaux(jetons[i], ecoute[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
      }
    }
    var reconnu = jetons.map(function () { return false; });
    i = 0; j = 0;
    while (i < n && j < m) {
      if (egaux(jetons[i], ecoute[j]) && t[i][j] === t[i + 1][j + 1] + 1) { reconnu[i] = true; i++; j++; }
      else if (t[i + 1][j] >= t[i][j + 1]) i++;
      else j++;
    }
    reconnu.forEach(function (r, k) { if (!r) mots[proprio[k]].ok = false; });

    var manquants = [];
    var bons = 0;
    mots.forEach(function (w) {
      if (w.ok) bons++;
      else if (manquants.indexOf(w.mot) === -1) manquants.push(w.mot);
    });
    return { score: mots.length ? Math.round(100 * bons / mots.length) : 0, mots: mots, manquants: manquants };
  }

  // Message affiché selon le score.
  function message(score) {
    if (score >= 90) return "Excellent !";
    if (score >= 70) return "Presque ! Réessaie les mots en rouge.";
    return "Écoute encore et réessaie.";
  }

  var Prononciation = { comparer: comparer, message: message };

  if (typeof module !== "undefined" && module.exports) module.exports = Prononciation;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Prononciation = Prononciation; }
})(typeof self !== "undefined" ? self : this);
