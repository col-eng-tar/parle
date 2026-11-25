# Ticket socle-pwa — Squelette de l'application installable (PWA) avec 4 écrans vides

**Zone : moteur** · **Mode : solo** · **Dépend de : —**

## Objectif
Créer une coquille d'application web installable sur téléphone, qui fonctionne hors-ligne, avec 4 écrans navigables. Ils sont encore vides : les tickets suivants les rempliront. À la fin, on peut ouvrir l'app sur le PC avec `node outils/serveur.js`, et Chrome propose de l'installer.

## Avant de commencer
- Lire `CLAUDE.md` en entier (format des fichiers JS, zones, règles).
- Lancer `node tests/run.js` : il doit passer (3 tests dans `tests/projet.test.js`).

## Ce qu'il faut faire

### 1. `outils/serveur.js`
Un serveur statique en Node pur (`http`, `fs`, `path`), qui sert le dossier `app/` sur `http://localhost:8080`. Le port peut se changer avec `PORT=9000 node outils/serveur.js`.
- Types MIME : `.html`, `.js` (`text/javascript`), `.css`, `.json`, `.webmanifest` (`application/manifest+json`), `.png`, `.svg`.
- `/` sert `app/index.html`, un fichier absent renvoie 404, et un chemin avec `..` qui sort de `app/` renvoie 403.
- Il exporte `creerServeur()` (sans `listen`) pour les tests, et n'écoute sur le port que s'il est lancé directement (`require.main === module`).

### 2. `app/index.html` + `app/css/style.css`
- `lang="fr"`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<link rel="manifest" href="manifest.webmanifest">`, `<meta name="theme-color">`.
- 4 sections : `<section id="ecran-accueil">`, `#ecran-conversation`, `#ecran-bilan`, `#ecran-reglages`. Une seule est visible à la fois.
- Une barre du bas avec 2 boutons : « Accueil » et « Réglages ». Les écrans conversation et bilan ont un bouton « ← Retour ».
- Accueil : le titre « Parle », le sous-titre « Ton coach d'anglais oral », et une zone vide `<div id="liste-scenarios">`.
- Les scripts sont chargés avec des balises `<script src>` classiques (pas de modules ES), dans l'ordre : `js/coeur/*.js`, puis `js/ui/*.js`.
- Design mobile d'abord : utilisable à 360 px de large, boutons d'au moins 48 px de haut, et thème sombre automatique avec `prefers-color-scheme`.

### 3. Navigation : `app/js/ui/app.js`
- La navigation passe par le hash : `#accueil` (par défaut), `#conversation`, `#bilan`, `#reglages`. Un hash inconnu ramène à `#accueil`.
- `Parle.App.aller(nom)` change d'écran. Le bouton retour du téléphone (historique) fonctionne.
- Avec `?debug=1` dans l'URL, `window.__parle` expose `{ App: Parle.App, ecranActuel: function () {...} }`.

### 4. Stockage : `app/js/coeur/stockage.js`
`Parle.Stockage.creer(backend)`, où `backend` est un objet qui a la forme de `localStorage` (`getItem`/`setItem`/`removeItem`). Il renvoie :
- `lire(cle, valeurParDefaut)` : relit du JSON ; si la valeur est absente ou si le JSON est invalide, renvoie `valeurParDefaut` ;
- `ecrire(cle, valeur)` : écrit du JSON ;
- `effacer(cle)`.
Toutes les clés sont préfixées par `parle.`. Si `backend.setItem` lève une erreur (stockage plein, navigation privée), `ecrire` renvoie `false` sans planter ; sinon il renvoie `true`.

### 5. `app/manifest.webmanifest`
`name` : « Parle — coach d'anglais », `short_name` : « Parle », `start_url` : `./`, `scope` : `./`, `display` : `standalone`, `lang` : `fr`, `background_color`, `theme_color`, et des icônes PNG 192×192 et 512×512 (`purpose: "any"`), plus une 512×512 `purpose: "maskable"`. Tous les chemins sont **relatifs** (l'app sera publiée dans un sous-dossier, par exemple `/parle/`).

### 6. Icônes : `outils/icones.js`
Un script Node pur (`zlib` pour la compression) qui écrit `app/icones/icone-192.png`, `icone-512.png` et `icone-maskable-512.png` : un disque coloré avec une bulle de dialogue blanche, simple. Le fichier maskable garde le dessin dans les 80 % centraux. Lancer le script une fois et **commiter les PNG**.

### 7. Hors-ligne : `app/sw.js`
- À l'installation, il met en cache la coquille : `./`, `index.html`, `manifest.webmanifest`, la CSS, tous les `js/**/*.js` existants et les icônes. La liste est une constante `COQUILLE` en haut du fichier.
- Pour les requêtes GET de la même origine : **réseau d'abord**, repli sur le cache. Chaque réponse réussie est remise en cache, ce qui permet d'ajouter des scénarios sans modifier `sw.js`.
- Les requêtes vers une autre origine (par exemple l'API d'IA) ne passent **jamais** par le cache.
- Nom du cache : `parle-v1`. À l'activation, les anciens caches `parle-*` sont supprimés.
- L'enregistrement se fait dans `app.js`, seulement si `"serviceWorker" in navigator`.

### 8. Tests : `tests/socle.test.js`
- `Stockage` avec un faux backend (`Map`) : lecture/écriture, valeur par défaut, JSON corrompu, `setItem` qui lève une erreur, préfixe `parle.`.
- Le manifest est un JSON valide, avec les champs du point 5, et chaque icône citée existe. On lit l'en-tête IHDR des PNG : signature PNG + largeur et hauteur exactes.
- Chaque entrée de `COQUILLE` dans `sw.js` (lue comme texte puis analysée) correspond à un fichier existant dans `app/`.
- `index.html` contient les 4 `id` d'écran et charge chaque `app/js/**/*.js` existant.
- Serveur : `creerServeur()` lancé sur un port libre (`listen(0)`) → `/` donne 200 en `text/html`, `/manifest.webmanifest` donne 200 en `application/manifest+json`, `/absent.js` donne 404 et `/../CLAUDE.md` donne 403. Le test arrête le serveur à la fin.

## Hors périmètre
- Aucun micro, aucune voix, aucun scénario, aucune IA : ce sont les tickets suivants.
- Pas de framework, de bundler, de dépendance npm ni de police ou de librairie en ligne (CDN).
- Pas de publication en ligne (c'est le ticket `publication`).
