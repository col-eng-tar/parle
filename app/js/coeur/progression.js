// Historique des séances, série de jours et erreurs fréquentes. Tout est local (via un objet Parle.Stockage).
(function (racine) {
  var CLE = "seances";
  var MAX_SEANCES = 200;
  var JOUR_MS = 86400000;
  var compteur = 0;

  // Numéro de jour calendaire en heure locale (insensible aux changements d'heure).
  function numeroJour(date) {
    return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / JOUR_MS);
  }

  function objet(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }

  // Seule définition de « séance valide » : objet avec une date ISO (chaîne) lisible.
  function seanceValide(s) {
    return objet(s) && typeof s.date === "string" && !isNaN(new Date(s.date).getTime());
  }

  function creer(stockage, horloge) {
    horloge = horloge || function () { return new Date(); };

    function toutes() {
      var liste = stockage.lire(CLE, []);
      return Array.isArray(liste) ? liste.filter(seanceValide) : [];
    }

    return {
      enregistrerSeance: function (seance) {
        var maintenant = horloge();
        compteur += 1;
        var s = {};
        Object.keys(seance || {}).forEach(function (k) { s[k] = seance[k]; });
        s.date = maintenant.toISOString();
        s.id = maintenant.getTime().toString(36) + "-" + compteur.toString(36) + "-" +
          Math.floor(Math.random() * 1679616).toString(36);
        var liste = toutes();
        liste.push(s); // la plus récente en dernier dans le stockage
        if (liste.length > MAX_SEANCES) liste = liste.slice(liste.length - MAX_SEANCES);
        stockage.ecrire(CLE, liste);
        return s;
      },

      // De la plus récente à la plus ancienne.
      seances: function () {
        return toutes().slice().reverse();
      },

      serie: function () {
        var jours = {};
        toutes().forEach(function (s) {
          var d = new Date(s.date);
          if (!isNaN(d.getTime())) jours[numeroJour(d)] = true;
        });
        var jour = numeroJour(horloge());
        if (!jours[jour]) jour -= 1; // la série peut finir hier
        var n = 0;
        while (jours[jour]) { n += 1; jour -= 1; }
        return n;
      },

      erreursFrequentes: function (n) {
        if (n === undefined) n = 3;
        var limite = horloge().getTime() - 30 * JOUR_MS;
        var groupes = {};
        var ordre = [];
        this.seances().forEach(function (s) {
          var t = new Date(s.date).getTime();
          if (isNaN(t) || t < limite) return;
          (Array.isArray(s.corrections) ? s.corrections : []).forEach(function (c) {
            if (!objet(c)) return;
            var cle = c.regle || String(c.corrige || "").toLowerCase();
            if (!cle) return;
            if (!groupes[cle]) {
              groupes[cle] = { cle: cle, original: c.original, corrige: c.corrige, explication: c.explication, fois: 0 };
              ordre.push(groupes[cle]);
            }
            groupes[cle].fois += 1;
          });
        });
        // tri stable : à égalité, la plus récemment vue d'abord
        return ordre.map(function (g, i) { return { g: g, i: i }; })
          .sort(function (a, b) { return b.g.fois - a.g.fois || a.i - b.i; })
          .map(function (x) { return x.g; })
          .slice(0, n);
      },

      totaux: function () {
        var liste = toutes();
        var mots = 0, secondes = 0;
        liste.forEach(function (s) {
          mots += Number(s.mots) || 0;
          secondes += Number(s.dureeSecondes) || 0;
        });
        return { seances: liste.length, mots: mots, minutes: Math.floor(secondes / 60) };
      },

      effacerTout: function () {
        stockage.effacer(CLE);
      }
    };
  }

  var Progression = { MAX_SEANCES: MAX_SEANCES, creer: creer };

  if (typeof module !== "undefined" && module.exports) module.exports = Progression;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Progression = Progression; }
})(typeof self !== "undefined" ? self : this);
