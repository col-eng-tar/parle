// Suivi de la progression dans l'interface : bannière et erreurs fréquentes (accueil),
// historique, et bouton « Effacer ma progression » (réglages). Crée Parle.App.progression.
(function (racine) {
  var App = racine.Parle.App;
  var doc = racine.document;

  var stockage = null;
  try { stockage = racine.Parle.Stockage.creer(racine.localStorage); } catch (e) { /* stockage indisponible */ }
  if (!stockage) stockage = racine.Parle.Stockage.creer({ getItem: function () { return null; }, setItem: function () { throw new Error("indisponible"); }, removeItem: function () {} });
  var prog = racine.Parle.Progression.creer(stockage);
  App.progression = prog;

  function el(tag, classe, texte) {
    var e = doc.createElement(tag);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }

  function pluriel(n, mot) { return n + " " + mot + (n > 1 ? "s" : ""); }

  function dessinerAccueil() {
    var serie = prog.serie();
    var t = prog.totaux();
    doc.getElementById("serie-titre").textContent =
      serie > 0 ? "🔥 " + pluriel(serie, "jour") + " d'affilée" : "Commence ta série aujourd'hui !";
    doc.getElementById("serie-totaux").textContent = pluriel(t.seances, "séance") + " · " + pluriel(t.mots, "mot");

    var erreurs = prog.erreursFrequentes(3);
    var bloc = doc.getElementById("accueil-erreurs");
    var liste = doc.getElementById("erreurs-liste");
    liste.textContent = "";
    bloc.hidden = !erreurs.length;
    erreurs.forEach(function (e) {
      var li = el("li");
      li.appendChild(el("del", "", e.original));
      li.appendChild(doc.createTextNode(" → "));
      li.appendChild(el("strong", "", e.corrige));
      if (e.fois > 1) li.appendChild(el("span", "erreur-fois", " (" + e.fois + " fois)"));
      liste.appendChild(li);
    });
  }

  function dessinerHistorique() {
    var zone = doc.getElementById("historique-contenu");
    zone.textContent = "";
    var seances = prog.seances().slice(0, 20);
    if (!seances.length) { zone.appendChild(el("p", "vide", "Aucune séance pour l'instant.")); return; }
    var liste = el("ul", "historique-liste");
    zone.appendChild(liste);
    App.scenarios.then(function (scs) {
      var titres = {};
      scs.forEach(function (s) { titres[s.id] = s.icone + " " + s.titre; });
      seances.forEach(function (s) {
        var li = el("li", "historique-ligne");
        var d = new Date(s.date);
        var quand = isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) +
          " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
        li.appendChild(el("strong", "", titres[s.scenarioId] || s.scenarioId));
        var nb = (s.corrections || []).length;
        li.appendChild(el("span", "historique-detail",
          quand + " · " + pluriel(s.mots || 0, "mot") + " · " + pluriel(nb, "correction")));
        liste.appendChild(li);
      });
    });
  }

  function brancherReglages() {
    var effacer = doc.getElementById("effacer-progression");
    if (!effacer) return;
    var boite = doc.getElementById("effacer-confirmation");
    var resultat = doc.getElementById("effacer-resultat");
    effacer.addEventListener("click", function () {
      resultat.textContent = "";
      boite.hidden = false;
      effacer.hidden = true;
      doc.getElementById("effacer-non").focus();
    });
    doc.getElementById("effacer-non").addEventListener("click", function () {
      boite.hidden = true;
      effacer.hidden = false;
    });
    doc.getElementById("effacer-oui").addEventListener("click", function () {
      prog.effacerTout();
      boite.hidden = true;
      effacer.hidden = false;
      resultat.textContent = "Ta progression a été effacée.";
    });
  }

  App.surEcran(function (nom) {
    if (nom === "accueil") dessinerAccueil();
    else if (nom === "historique") dessinerHistorique();
    else if (nom === "reglages") {
      var boite = doc.getElementById("effacer-confirmation");
      if (boite) { boite.hidden = true; doc.getElementById("effacer-progression").hidden = false; }
    }
  });

  // L'accueil est déjà affiché quand ce fichier se charge : on le dessine tout de suite.
  dessinerAccueil();
  brancherReglages();
})(self);
