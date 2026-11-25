// Navigation entre les 5 écrans (par le hash, ex. #conversation?sc=sc-test) et enregistrement du service worker.
// Les autres modules s'abonnent avec Parle.App.surEcran(fn) : fn(nom, parametres) à chaque affichage.
(function (racine) {
  var ECRANS = ["accueil", "conversation", "bilan", "reglages", "historique"];
  var actuel = "accueil";
  var abonnes = [];

  function lireHash() {
    var brut = (racine.location.hash || "").replace(/^#/, "");
    var coupe = brut.indexOf("?");
    var nom = coupe === -1 ? brut : brut.slice(0, coupe);
    var params = {};
    if (coupe !== -1) {
      brut.slice(coupe + 1).split("&").forEach(function (paire) {
        if (!paire) return;
        var eq = paire.indexOf("=");
        var cle = eq === -1 ? paire : paire.slice(0, eq);
        var val = eq === -1 ? "" : paire.slice(eq + 1);
        try { params[decodeURIComponent(cle)] = decodeURIComponent(val); } catch (e) { /* ignoré */ }
      });
    }
    return { nom: ECRANS.indexOf(nom) !== -1 ? nom : "accueil", brut: nom, params: params };
  }

  function afficher(nom, params) {
    actuel = nom;
    ECRANS.forEach(function (e) {
      var el = document.getElementById("ecran-" + e);
      if (el) el.hidden = e !== nom;
    });
    var boutons = document.querySelectorAll(".barre button");
    for (var i = 0; i < boutons.length; i++) {
      if (boutons[i].getAttribute("data-aller") === nom) boutons[i].setAttribute("aria-current", "page");
      else boutons[i].removeAttribute("aria-current");
    }
    abonnes.forEach(function (fn) {
      try { fn(nom, params || {}); } catch (e) { console.error(e); }
    });
  }

  function surHash() {
    var h = lireHash();
    if (h.brut !== h.nom) {
      // hash inconnu : on revient à l'accueil sans empiler l'historique
      racine.history.replaceState(null, "", "#" + h.nom);
    }
    afficher(h.nom, h.params);
  }

  var App = {
    ECRANS: ECRANS,
    // aller("conversation", { sc: "sc-test" }) ouvre #conversation?sc=sc-test
    aller: function (nom, params) {
      if (ECRANS.indexOf(nom) === -1) nom = "accueil";
      var cible = "#" + nom;
      var morceaux = [];
      Object.keys(params || {}).forEach(function (k) {
        morceaux.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
      });
      if (morceaux.length) cible += "?" + morceaux.join("&");
      if (racine.location.hash === cible) afficher(nom, params || {});
      else racine.location.hash = cible;
    },
    surEcran: function (fn) { abonnes.push(fn); },
    parametres: function () { return lireHash().params; }
  };

  racine.Parle = racine.Parle || {};
  racine.Parle.App = App;

  if (/[?&]debug=1(&|$)/.test(racine.location.search)) {
    racine.__parle = { App: App, ecranActuel: function () { return actuel; } };
  }

  function demarrer() {
    var boutons = document.querySelectorAll("[data-aller]");
    for (var i = 0; i < boutons.length; i++) {
      boutons[i].addEventListener("click", function (ev) {
        App.aller(ev.currentTarget.getAttribute("data-aller"));
      });
    }
    racine.addEventListener("hashchange", surHash);
    surHash();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function () { /* hors-ligne indisponible */ });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})(self);
