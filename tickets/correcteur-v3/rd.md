# Ticket correcteur-v3 — make-photo sans « photo album », commentaire de sw.js nuancé

**Zone : moteur** · **Mode : solo** · **Dépend de : correcteur-v2**

## Objectif
Deux retouches après `correcteur-v2` :
1. La règle `make-photo` corrige à tort « We made a photo album » en « We took a photo album ». Il faut qu'elle ne se déclenche plus quand « photo » est le premier mot d'un nom composé (album, book, collage…).
2. Le commentaire en tête d'`app/sw.js` affirme qu'« en ligne, l'app reçoit toujours les derniers fichiers ». C'est inexact : GitHub Pages envoie `Cache-Control: max-age=600`, donc le cache HTTP du navigateur peut servir un fichier vieux de 10 minutes au plus. Il faut corriger ce **commentaire**, sans changer la logique du service worker.

Les autres règles, le format des règles, l'API du correcteur, `NOM_CACHE` (`"parle-v1"`) et le code de `sw.js` ne changent pas.

## Avant de commencer
- Lire `CLAUDE.md` et ce ticket en entier, puis lancer `node tests/run.js` (doit passer).
- Lire `tickets/correcteur-v2/rd.md` (sections 4 et 6, et la question 3), `app/js/coeur/regles.js` (règle `make-photo` et son commentaire), `app/js/coeur/correcteur.js`, `tests/correcteur.test.js`, `app/sw.js`, `tests/sw.test.js` et `tests/socle.test.js`.
- Constat sur `main` : « We made a photo album » → « We took a photo album », « I want to make a photo book » → « I want to take a photo book », « Let's make a photo collage » → « Let's take a photo collage », « She makes photo collages » → « She takes photo collages ».

## Ce qu'il faut faire

### 1. `make-photo` : ne pas toucher aux noms composés avec « photo »
- Ajouter à la fin du `motif` de `make-photo`, après le `\\b` final, un lookahead négatif : la règle ne se déclenche pas si le mot corrigé est suivi d'une espace ou d'un tiret puis de l'un de ces mots (singulier ou pluriel) : `album`, `book`, `collage`, `frame`, `montage`, `slideshow`, `wall`, `gallery`/`galleries`, `exhibition`, `shoot`, `booth`.
  - Motif conseillé à ajouter : `(?![ -](?:albums?|books?|collages?|frames?|montages?|slideshows?|walls?|galler(?:y|ies)|exhibitions?|shoots?|booths?)\\b)` (dans la chaîne JS de `regles.js`, d'où le `\\b`).
  - Cet ajout a été essayé sur le motif actuel : il donne exactement les résultats de la section 2.
- Garder l'id, le remplacement `$1 $2$3`, les `correspondances`, l'`explication` et les `exemples`.
- Compléter le commentaire au-dessus de la règle dans `regles.js` : « photo album/book/collage… » est un nom composé (on fait bien un album photo), on ne corrige donc pas. « Make a photo shoot » n'est pas non plus corrigé (on dirait « do a photo shoot », pas « take »).

### 2. Résultats attendus (`Correcteur.corrigerPhrase(x).phraseCorrigee`)
- Plus corrigés (sortie = entrée, 0 correction) : « We made a photo album », « I want to make a photo book », « Let's make a photo collage », « She makes photo collages », « I made a photo-book », « We are making a photo frame for grandma », « Make a photo album ».
- Toujours corrigés :
  - « I want to make a photo » → « I want to take a photo » ;
  - « She made some photos » → « She took some photos » ;
  - « Let's make a selfie » → « Let's take a selfie » ;
  - « I made a picture with my phone » → « I took a picture with my phone » ;
  - « We made a photo album and I made a photo » → « We made a photo album and I took a photo » (seule la deuxième est corrigée) ;
  - « I made a photo, album later » → « I took a photo, album later » (la virgule coupe le nom composé).

### 3. Tests (dans `tests/correcteur.test.js`, en **ajout**)
- Un nouveau test « make-photo : noms composés avec photo » qui vérifie les 7 phrases « plus corrigées » (0 correction avec toutes les règles) et les 2 dernières phrases « toujours corrigées » de la section 2 (sortie exacte, règle `make-photo`).
- Les tests existants (dont les 4 couples `make-photo` de `correcteur-v2` et la liste « phrases correctes courantes ») ne changent pas.

### 4. Commentaire d'`app/sw.js`
Remplacer les lignes de commentaire 2 et 3 actuelles (« Réseau d'abord : en ligne, l'app reçoit toujours les derniers fichiers ; si un jour on passe en cache d'abord, il faudra versionner NOM_CACHE. ») par un commentaire qui dit, en français :
- réseau d'abord : en ligne, l'app demande chaque fichier au réseau et met à jour le cache `parle-v1` avec la réponse ;
- mais GitHub Pages envoie `Cache-Control: max-age=600` : le cache HTTP du navigateur peut répondre à la place du réseau pendant 10 minutes au plus. Une nouvelle version publiée peut donc arriver **jusqu'à 10 minutes en retard** (recharger après ce délai) ;
- si un jour on passe en cache d'abord, il faudra versionner `NOM_CACHE`.

Seules des lignes commençant par `//` changent. Le code (dont l'appel `fetch(req)`) ne change pas. Le texte doit contenir `max-age=600` et `10 min`.

## Hors périmètre
- Ne modifier que `app/js/coeur/regles.js` (motif et commentaire de `make-photo`), `tests/correcteur.test.js` (ajout) et `app/sw.js` (commentaires seulement).
- Ne pas toucher `app/scenarios/`, `app/js/coeur/dialogue.js`, `app/js/ui/`, `correcteur.js`, `tests/socle.test.js` ni `tests/sw.test.js`.
- Ne pas changer `NOM_CACHE`, ni ajouter `{ cache: "no-cache" }` ou une autre option à `fetch` : ce serait un changement de comportement, à faire dans un ticket séparé si on le veut (voir la question pour le router).
- Pas de fonction dans `regles.js`, pas de nouveau champ de règle. Les autres règles gardent leur comportement.
- Ne supprimer ni affaiblir aucun test existant.
- Ne pas modifier `tickets/BOARD.md` ni `tickets/correcteur-v2/`.

## Questions pour le router
1. **Retard de 10 minutes** : pour le supprimer, `sw.js` pourrait appeler `fetch(req, { cache: "no-cache" })` (le navigateur revalide alors chaque fichier auprès de GitHub Pages). C'est la question 3 de `correcteur-v2`, toujours ouverte : ce ticket se contente du commentaire.
