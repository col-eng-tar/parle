// Navigation entre les 4 écrans (par le hash) et enregistrement du service worker.
(function (racine) {
  var ECRANS = ["accueil", "conversation", "bilan", "reglages"];
  var actuel = "accueil";

  function nomDepuisHash() {
    var nom = (racine.location.hash || "").replace(/^#/, "");
    return ECRANS.indexOf(nom) !== -1 ? nom : "accueil";
  }

  function afficher(nom) {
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
  }

  function surHash() {
    var nom = nomDepuisHash();
    if (racine.location.hash !== "#" + nom) {
      // hash inconnu : on revient à l'accueil sans empiler l'historique
      racine.history.replaceState(null, "", "#" + nom);
    }
    afficher(nom);
  }

  var App = {
    ECRANS: ECRANS,
    aller: function (nom) {
      if (ECRANS.indexOf(nom) === -1) nom = "accueil";
      if (racine.location.hash === "#" + nom) afficher(nom);
      else racine.location.hash = "#" + nom;
    }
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
