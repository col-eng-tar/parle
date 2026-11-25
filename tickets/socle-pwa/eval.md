# Critères de validation — socle-pwa

## A. Rien n'est cassé
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/projet.test.js` est vide
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`

## B. Fichiers présents
- [ ] `app/index.html`, `app/css/style.css`, `app/js/ui/app.js`, `app/js/coeur/stockage.js`, `app/manifest.webmanifest`, `app/sw.js`, `outils/serveur.js`, `outils/icones.js`, `tests/socle.test.js` existent
- [ ] `app/icones/icone-192.png`, `icone-512.png` et `icone-maskable-512.png` existent. Le test de `tests/socle.test.js` vérifie leurs dimensions exactes à partir de l'en-tête IHDR
- [ ] `node outils/icones.js` relancé régénère les 3 PNG sans erreur (code 0)

## C. Tests automatiques ajoutés (dans tests/socle.test.js)
- [ ] Stockage : valeur par défaut si la clé est absente, valeur par défaut si le JSON est corrompu, `ecrire` renvoie `false` quand `setItem` lève une erreur, et la clé réelle commence par `parle.`
- [ ] Le manifest a `display: "standalone"`, `start_url: "./"`, des chemins d'icônes relatifs (aucun ne commence par `/`), et une icône `maskable`
- [ ] Chaque entrée de `COQUILLE` dans `sw.js` correspond à un fichier existant dans `app/`
- [ ] `index.html` contient `ecran-accueil`, `ecran-conversation`, `ecran-bilan`, `ecran-reglages`, et charge chaque fichier de `app/js/`
- [ ] Le serveur donne 200 pour `/` et `/manifest.webmanifest` (avec le bon Content-Type), 404 pour `/absent.js` et 403 pour `/../CLAUDE.md`

## D. Dans le navigateur (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] Après `node outils/serveur.js`, `http://localhost:8080/?debug=1` s'ouvre sans erreur dans la console, et `window.__parle.ecranActuel()` renvoie `"accueil"`
- [ ] `location.hash = "#reglages"` affiche l'écran réglages et lui seul, et `location.hash = "#nimporte"` ramène à l'accueil
- [ ] `navigator.serviceWorker.controller` n'est pas `null` après un rechargement
- [ ] À 360 px de large, rien ne dépasse horizontalement : `document.documentElement.scrollWidth <= 360`
