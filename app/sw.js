// Service worker : coquille en cache, réseau d'abord pour la même origine.
// Réseau d'abord : en ligne, l'app demande chaque fichier au réseau et met à jour le cache parle-v1 avec la réponse.
// Mais GitHub Pages envoie Cache-Control: max-age=600 : le cache HTTP du navigateur peut répondre à la place
// du réseau pendant 10 minutes au plus. Une nouvelle version publiée peut donc arriver jusqu'à 10 min en retard
// (recharger après ce délai). Si un jour on passe en cache d'abord, il faudra versionner NOM_CACHE.
var NOM_CACHE = "parle-v1";

var COQUILLE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/coeur/stockage.js",
  "js/coeur/dialogue.js",
  "js/coeur/regles.js",
  "js/coeur/correcteur.js",
  "js/coeur/prononciation.js",
  "js/coeur/progression.js",
  "js/coeur/ia.js",
  "js/coeur/validation-scenario.js",
  "js/ui/app.js",
  "js/ui/voix.js",
  "js/ui/saisie.js",
  "js/ui/reglages.js",
  "js/ui/chargeur-scenarios.js",
  "js/ui/accueil.js",
  "js/ui/suivi.js",
  "js/ui/conversation.js",
  "scenarios/index.js",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(NOM_CACHE).then(function (cache) { return cache.addAll(COQUILLE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms.filter(function (n) {
        return n.indexOf("parle-") === 0 && n !== NOM_CACHE;
      }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // autre origine : jamais de cache

  event.respondWith(
    fetch(req).then(function (rep) {
      if (rep && rep.ok) {
        var copie = rep.clone();
        caches.open(NOM_CACHE).then(function (cache) { cache.put(req, copie); });
      }
      return rep;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === "navigate" ? caches.match("index.html") : undefined);
      });
    })
  );
});
