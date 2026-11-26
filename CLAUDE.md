# CLAUDE.md

Parle : un coach d'anglais oral inspiré de Loora. C'est une application web installable sur téléphone (PWA), en JavaScript pur, sans dépendance. On parle à voix haute avec un tuteur, qui répond et corrige. Il y a deux modes : **hors-ligne** (dialogues écrits à l'avance et correcteur à règles) et **IA** (Claude, si l'utilisateur colle sa propre clé API dans les réglages).

## Carte du projet
- `app/` : tout ce qui est publié (c'est la racine du site).
  - `index.html`, `manifest.webmanifest`, `sw.js` (service worker), `css/`, `icones/`.
  - `js/coeur/` : la logique **pure** (dont `dialogue.js` = moteur de conversation, `validation-scenario.js` = validateur de scénarios), `progression.js` = séances, série de jours et erreurs fréquentes (stockage et horloge passés en paramètres), testable sous Node. Pas de DOM, pas de `fetch` direct (on le passe en paramètre), pas de `localStorage` direct (on passe un objet de stockage).
    Correcteur hors-ligne : `regles.js` (règles, données pures) + `correcteur.js` (`Parle.Correcteur.corriger` / `corrigerPhrase`).
    Exercice « Répéter » : `prononciation.js` (`Parle.Prononciation.comparer(attendu, entendu)` → score, mots ok/pas ok, manquants).
  - `js/ui/` : tout ce qui touche au navigateur (écrans, micro, synthèse vocale, chargement des scénarios).
  - `scenarios/` : les **données**. `index.js` = liste ordonnée des ids ; `sc-<nom>.js` = un scénario de conversation.
- Mode IA : `app/js/coeur/ia.js` (`Parle.IA`, requête et lecture de la réponse, `fetch` en paramètre) ; réglages (clés `Stockage` : `cleApi`, `modeleIa`, `niveau`, `iaActive`) dans `app/js/ui/reglages.js`, conversation dans `app/js/ui/conversation.js`. La clé ne vit que dans le `localStorage` de l'appareil.
- `tests/` : `run.js` lance tous les fichiers `tests/*.test.js` ; `fixtures/` = données de test (jamais chargées dans l'app, sauf `?debug=1&fixture=1` avec `FIXTURES=1 node outils/serveur.js`) ; `valider-scenario.js` = validateur en ligne de commande.
- `outils/` : scripts Node (serveur local, génération des icônes).
- `.github/workflows/publier.yml` : lance les tests puis publie `app/` sur GitHub Pages à chaque push sur `main`.
- `docs/` : formats et guides (`FORMAT-SCENARIO.md`, `INSTALLER-SUR-TELEPHONE.md`).
- `tickets/` : un dossier par ticket (`rd.md`, `eval.md`), `BOARD.md` = tableau ; `_modele-scenario/` = modèle de ticket pour un nouveau scénario.

## Format des fichiers JS (navigateur ET Node, sans bundler)
```js
(function (racine) {
  var Module = { /* ... */ };
  if (typeof module !== "undefined" && module.exports) module.exports = Module;
  else { racine.Parle = racine.Parle || {}; racine.Parle.Module = Module; }
})(typeof self !== "undefined" ? self : this);
```

## Commandes
- Tests : `node tests/run.js` (code de sortie 0 seulement si tout passe).
- Lancer l'app sur le PC : `node outils/serveur.js`, puis ouvrir http://localhost:8080 dans Chrome (le micro marche sur localhost).
- Valider un scénario : `node tests/valider-scenario.js app/scenarios/sc-x.js` (format : `docs/FORMAT-SCENARIO.md`).
- Essayer le scénario de test dans le navigateur : `FIXTURES=1 node outils/serveur.js` puis `http://localhost:8080/?clavier=1&debug=1&fixture=1`.
- Sur le téléphone : voir `docs/INSTALLER-SUR-TELEPHONE.md` (publication automatique sur GitHub Pages).

## Zones
- `moteur` : tout sauf `app/scenarios/` (`app/js/`, `app/css/`, `app/index.html`, `app/sw.js`, `app/manifest.webmanifest`, `app/icones/`, `tests/`, `outils/`, `docs/`, `.github/`). **Un seul ticket moteur à la fois.**
- `contenu` : uniquement `app/scenarios/` (nouveau fichier `sc-*.js` + son id dans `app/scenarios/index.js`). Plusieurs en parallèle possibles.

## Règles pour les agents
1. Lire `CLAUDE.md` et le ticket en entier avant de coder.
2. Un ticket **contenu** ne modifie QUE `app/scenarios/`. Jamais `app/js/`.
3. Un ticket **moteur** ne doit jamais casser un scénario existant.
4. `node tests/run.js` doit passer **avant chaque commit**.
5. On ne supprime ni n'affaiblit un test existant pour le faire passer. Si un test est faux, on le signale au router.
6. Aucune dépendance npm, aucun framework, aucun CDN : l'app doit marcher hors-ligne.
7. **Aucune clé API dans le dépôt**, ni dans le code, ni dans les tests, ni dans les docs. La clé vit seulement dans le `localStorage` du téléphone de l'utilisateur. Les tests utilisent un faux `fetch`.
8. Les textes de l'interface sont en **français**, et ce que dit le tuteur est en **anglais** (en-US).
9. Un nouveau champ de scénario = une ligne dans `docs/FORMAT-SCENARIO.md` + une règle dans le validateur + un test.
