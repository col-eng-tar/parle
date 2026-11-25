// Stockage clé/valeur en JSON, au-dessus d'un objet de forme localStorage.
(function (racine) {
  var PREFIXE = "parle.";

  var Stockage = {
    PREFIXE: PREFIXE,
    creer: function (backend) {
      return {
        lire: function (cle, valeurParDefaut) {
          try {
            var brut = backend.getItem(PREFIXE + cle);
            if (brut === null || brut === undefined) return valeurParDefaut;
            return JSON.parse(brut);
          } catch (e) {
            return valeurParDefaut;
          }
        },
        ecrire: function (cle, valeur) {
          try {
            backend.setItem(PREFIXE + cle, JSON.stringify(valeur));
            return true;
          } catch (e) {
            return false;
          }
        },
        effacer: function (cle) {
          try { backend.removeItem(PREFIXE + cle); } catch (e) { /* ignoré */ }
        }
      };
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Stockage;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Stockage = Stockage; }
})(typeof self !== "undefined" ? self : this);
