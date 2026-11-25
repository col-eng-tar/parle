// Charge les scénarios : lit scenarios/index.js, injecte un <script> par id, valide chacun.
// Un scénario invalide est écarté (console.error) ; l'appli continue.
(function (racine) {
  function injecter(fenetre, src) {
    return new Promise(function (resolve) {
      var doc = fenetre.document;
      var s = doc.createElement("script");
      s.src = src;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      doc.head.appendChild(s);
    });
  }

  // Charge un fichier de scénario et renvoie les scénarios qu'il a déclarés.
  function chargerFichier(fenetre, src) {
    fenetre.ParleScenarios = [];
    return injecter(fenetre, src).then(function (ok) {
      var recus = fenetre.ParleScenarios || [];
      fenetre.ParleScenarios = [];
      return ok ? recus : null;
    });
  }

  function charger(fenetre) {
    var valides = [];
    var ids = [];
    var recherche = (fenetre.location && fenetre.location.search) || "";
    var fixture = /[?&]debug=1(&|$)/.test(recherche) && /[?&]fixture=1(&|$)/.test(recherche);

    function accepter(sc, source) {
      var r = fenetre.Parle.ValidationScenario.valider(sc, ids);
      if (!r.ok) {
        console.error("Scénario écarté (" + source + ") :\n" + r.erreurs.join("\n"));
        return;
      }
      ids.push(sc.id);
      valides.push(sc);
    }

    function chargerId(id) {
      return chargerFichier(fenetre, "scenarios/" + id + ".js").then(function (recus) {
        if (recus === null) { console.error("Scénario introuvable : scenarios/" + id + ".js"); return; }
        if (recus.length === 0) { console.error("Scénario vide : scenarios/" + id + ".js"); return; }
        recus.forEach(function (sc) { accepter(sc, id); });
      });
    }

    fenetre.ParleScenarios_index = undefined;
    return injecter(fenetre, "scenarios/index.js").then(function (ok) {
      var liste = ok && Array.isArray(fenetre.ParleScenarios_index) ? fenetre.ParleScenarios_index : [];
      if (!ok) console.error("Liste des scénarios introuvable : scenarios/index.js");
      var suite = Promise.resolve();
      liste.forEach(function (id) { suite = suite.then(function () { return chargerId(id); }); });
      return suite;
    }).then(function () {
      if (!fixture) return;
      return chargerFichier(fenetre, "__fixtures/sc-test.js").then(function (recus) {
        if (recus) recus.forEach(function (sc) { accepter(sc, "__fixtures/sc-test"); });
      });
    }).then(function () { return valides; });
  }

  var Chargeur = { charger: charger };

  if (typeof module !== "undefined" && module.exports) module.exports = Chargeur;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Chargeur = Chargeur; }
})(typeof self !== "undefined" ? self : this);
