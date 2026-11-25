# Ticket publication — Publication automatique sur GitHub Pages et guide d'installation sur le téléphone

**Zone : moteur** · **Mode : solo** · **Dépend de : socle-pwa**

## Objectif
Pour que le micro et l'installation fonctionnent sur le téléphone, l'app doit être servie en **HTTPS**. On la publie donc gratuitement sur GitHub Pages, à chaque push sur `main`, mais seulement si les tests passent. Le code de l'app ne change pas.

## Avant de commencer
- Lire `CLAUDE.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. `.github/workflows/publier.yml`
- Déclencheurs : `push` sur `main`, et `workflow_dispatch` (lancement à la main).
- `permissions` : `contents: read`, `pages: write`, `id-token: write`. `concurrency` : groupe `pages`.
- Job `tests` (`ubuntu-latest`) : `actions/checkout`, `actions/setup-node` (Node 22), puis `node tests/run.js`.
- Job `publier` avec `needs: tests` et `environment: github-pages` : `actions/configure-pages`, `actions/upload-pages-artifact` avec `path: app` (on publie **seulement** le dossier `app/`, jamais `tickets/` ni `tests/`), puis `actions/deploy-pages`.
- Utiliser les versions majeures actuelles des actions officielles (`@v4` / `@v5`, selon l'action).

### 2. `docs/INSTALLER-SUR-TELEPHONE.md`
Un guide en français pour un débutant, avec des étapes numérotées et les commandes exactes :
1. Créer un compte GitHub (si besoin), puis un dépôt **public** nommé `parle`, vide. Un compte gratuit ne peut publier sur Pages qu'à partir d'un dépôt public. Le dépôt ne contient aucune clé, c'est sans risque.
2. Dans le terminal du projet : `git remote add origin https://github.com/<pseudo>/parle.git` puis `git push -u origin main`.
3. Sur GitHub : Settings → Pages → Source : **GitHub Actions**.
4. Onglet Actions : attendre la coche verte. L'adresse est `https://<pseudo>.github.io/parle/`.
5. **Android** (Chrome) : ouvrir l'adresse → menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »), puis autoriser le micro à la première conversation.
6. **iPhone** (Safari) : Partager → « Sur l'écran d'accueil ». Le micro peut être limité sur iPhone : le mode clavier marche toujours.
7. Mettre à jour l'app : `git push` → l'app se met à jour au prochain lancement avec du réseau.
8. Ce qui se passe si la coche est rouge : les tests ont échoué, rien n'est publié, l'ancienne version reste en ligne.

### 3. `CLAUDE.md`
Dans « Commandes », remplacer la ligne « Sur le téléphone » par un lien vers ce guide, et ajouter `.github/workflows/publier.yml` à la carte du projet.

### 4. Test : `tests/publication.test.js`
On lit `publier.yml` comme du texte (pas de parseur YAML) et on vérifie :
- qu'il contient `node tests/run.js`, `needs: tests`, `path: app` et `branches:` avec `main` ;
- qu'il ne contient ni `path: .` ni `path: ./`.
Le test vérifie aussi que `docs/INSTALLER-SUR-TELEPHONE.md` existe et contient « GitHub Actions », « Installer l'application » et « Sur l'écran d'accueil ».

## Hors périmètre
- Aucune modification de `app/`.
- Ne pas créer le dépôt GitHub ni pousser : c'est Colin qui le fait, en suivant le guide.
- Pas d'autre hébergeur, ni de nom de domaine.
