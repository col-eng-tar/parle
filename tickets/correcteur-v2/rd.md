# Ticket correcteur-v2 — Raffiner le correcteur (faux positifs, « explain me », cache du service worker)

**Zone : moteur** · **Mode : solo** · **Dépend de : correcteur**

## Objectif
Corriger les problèmes relevés en test du correcteur hors-ligne : quatre règles se déclenchent sur des phrases correctes ou proposent une correction maladroite. Il faut aussi prouver par un test que les PWA déjà installées reçoivent les nouveaux fichiers. Le moteur de dialogue (`app/js/coeur/dialogue.js`), les scénarios (`app/scenarios/`) et l'affichage des cartes de correction ne changent pas.

## Avant de commencer
- Lire `CLAUDE.md` et ce ticket en entier, puis lancer `node tests/run.js` (doit passer).
- Lire `app/js/coeur/regles.js`, `app/js/coeur/correcteur.js`, `app/sw.js`, `tests/correcteur.test.js` et `tests/socle.test.js`.
- Rappel sur le fonctionnement actuel : chaque règle est une chaîne de regex appliquée au texte d'origine. Quand deux correspondances commencent au même endroit, c'est la règle placée **avant** dans `Parle.Regles` qui gagne (voir `corrigerPhrase`). Les lookbehind `(?<! … )` sont autorisés : Node et Chrome Android les prennent en charge.

## Ce qu'il faut faire

### 1. `its-depend` : plus de correction après un auxiliaire ou « to »
Problème : « Does it depend on the weather? » devient « Does it depends on the weather? ».
- Modifier le `motif` de `its-depend` pour qu'il ne se déclenche pas quand `it depend` suit immédiatement l'un de ces mots (sans tenir compte de la casse, avec une seule espace entre les deux) : `does`, `do`, `did`, `will`, `would`, `can`, `could`, `should`, `may`, `might`, `must`, `to`, leurs formes négatives (`doesn't`, `don't`, `didn't`, `won't`, `wouldn't`, `can't`, `cannot`, `couldn't`, `shouldn't`, `mustn't`, avec `'` ou `’`), et les causatifs `let`, `make`, `makes`, `made`.
- Méthode conseillée : un lookbehind négatif placé devant `\b(?:it['’]s|it) depend\b`.
- Doivent **toujours** être corrigés : « It's depend » → « It depends », « it depend on you » → « it depends on you », « Do you think it depend on me? » → « Do you think it depends on me? » (ici, c'est « think » qui précède « it »).

### 2. `explain-me` : « Explain this to me », et non « Explain to me this »
Problème : « Explain me this » donne aujourd'hui « Explain to me this », ce qui n'est pas naturel.
- **`explain-me`** (on garde l'id) : « explain me » suivi d'un pronom court `this`, `that`, `it`, `them`, `these`, `those` ou `everything`, lui-même suivi de la fin de la phrase ou d'une ponctuation (`. , ; ! ?`) → `explain <pronom> to me`.
  - Motif conseillé : `\b(explain) me (this|that|it|them|these|those|everything)(?=\s*(?:[.,;!?]|$))`, remplacement `$1 $2 to me`.
  - « Explain me this » → « Explain this to me » ; « Can you explain me this, please? » → « Can you explain this to me, please? » ; « Explain me it » → « Explain it to me ».
- **Nouvelle règle `explain-me-groupe`**, placée **juste après** `explain-me` dans le tableau : tout autre « explain me » → `explain to me`.
  - Motif conseillé : `\b(explain) me\b`, remplacement `$1 to me`.
  - Explication (en français, une phrase), par exemple : « Avec « explain », la personne s'introduit par « to » : « explain to me how… » ».
  - `exemples` : `{ faux: "Can you explain me how it works?", juste: "Can you explain to me how it works?" }`.
- **Choix documenté pour « explain me + groupe long »** : le correcteur ne sait pas où finit un groupe nominal. Il produit donc `explain to me + groupe`, qui est correct en anglais quand le groupe est long ou est une question indirecte (« explain to me how it works », « explain to me the rules of the game »). « Explain me this problem » donne ainsi « Explain to me this problem ». Ce choix doit être écrit dans un commentaire au-dessus des deux règles dans `regles.js`.
- **Ce critère remplace celui du ticket `correcteur`.** Dans `tickets/correcteur/eval.md` et dans le test `correcteur : majuscule du début conservée` de `tests/correcteur.test.js`, on attendait `corrigerPhrase("Explain me this").phraseCorrigee === "Explain to me this"`. Cette attente est désormais fausse : elle valide une phrase anglaise maladroite.
  - Conformément à la règle 5 de `CLAUDE.md`, ce ticket **signale** ce test faux au router. Le worker doit **mettre à jour** l'assertion avec `"Explain this to me"`, sans la supprimer : le test vérifie toujours que la majuscule du début est conservée.
  - Le worker indique ce changement et sa justification dans son rapport et dans le message de commit.
  - Ne pas modifier `tickets/correcteur/` : il reste comme historique, et c'est ce ticket qui fait foi.

### 3. `age-have` : ne corriger que l'âge
Problème : « I have 5 years in this company » et « I have three years left » sont corrigés à tort.
- Nouveau `motif` : `I have <nombre> years` n'est corrigé que si l'on a l'une de ces deux formes :
  - (a) il est suivi de `old` ;
  - (b) il est suivi de la fin de la phrase, d'une ponctuation (`. , ; ! ?`) ou des mots `and` / `but`.
- Motif conseillé : `"\\bI have " + NOMBRE + " years(?: old\\b|(?=\\s*(?:[.,;!?]|$|and\\b|but\\b)))"`, avec le même remplacement `I am $1`.
- Toujours corrigés :
  - « I have 20 years » → « I am 20 » ;
  - « I have 20 years old » → « I am 20 » ;
  - « I have 20 years. » → « I am 20. » ;
  - « I have 20 years and I am agree » → « I am 20 and I agree » (test existant).
- Plus corrigés : « I have 5 years in this company », « I have three years left », « I have 3 years left », « I have 5 years of experience », « I have two years to finish my degree ».
- Limite connue, à écrire en commentaire dans `regles.js` : « I have 3 years and 2 months left » sera encore corrigé.

### 4. `make-photo` : seulement les photos
- Le verbe peut être `make`, `makes`, `made` ou `making`. Il est remplacé par `take`, `takes`, `took` ou `taking` (avec `correspondances`, comme dans `didnt-passe`).
- Il peut être suivi d'un déterminant facultatif parmi `a`, `an`, `the`, `some`, `my`, `your`, `our`, `two`, `three`, `a few`, `lots of` et `many`.
- Il est ensuite suivi de :
  - `photo(s)` ou `selfie(s)` : toujours corrigé ;
  - `picture(s)` : corrigé **seulement** si le mot est suivi de `with` + (`my|your|his|her|our|their|a|the`) + (`phone|camera|smartphone|mobile`). Sans ce contexte, « make a picture » peut vouloir dire dessiner ou peindre : on ne corrige pas. Ce choix doit être écrit en commentaire dans `regles.js`.
- Il ne faut pas de double espace quand le déterminant est absent. Par exemple : groupe 2 = `((?:a|an|the|…) )?`, remplacement `$1 $2$3`.
- Résultats attendus :
  - « I want to make a photo » → « I want to take a photo » ;
  - « She made some photos » → « She took some photos » ;
  - « Let's make a selfie » → « Let's take a selfie » ;
  - « I made a picture with my phone » → « I took a picture with my phone ».
- Pas touchés : « I want to make a drawing », « Let's make a cake », « I make a picture of my cat ».

### 5. Phrases correctes courantes : 0 correction (nouveau test)
Ajouter dans `tests/correcteur.test.js` un **nouveau** test, sans toucher à la liste existante des 7 phrases. Il vérifie que chacune de ces phrases donne `[]` avec toutes les règles :
- « Does it depend on the weather? », « Does it depend on me? », « Will it depend on the price? », « It doesn't depend on me », « Can it depend on the time? », « I want it to depend on you »
- « I have 5 years of experience », « I have 5 years in this company », « I have three years left », « I have 3 years left », « I have two years to finish my degree »
- « Can you explain this to me? », « Explain it to me, please », « Can you explain to me how it works? »
- « I took a photo », « I want to make a drawing », « Let's make a cake », « I make a picture of my cat »

Et un test des sorties attendues : chaque couple « faux → phraseCorrigee » des sections 1 à 4 ci-dessus, avec l'id de la règle déclenchée.

### 6. Cache du service worker : prouver que « réseau d'abord » suffit
Constat sur `main` :
- `app/sw.js` est en **réseau d'abord** depuis sa première version. Pour toute requête GET de même origine, il appelle `fetch(req)`, met la réponse dans le cache, et n'utilise le cache que si le réseau échoue.
- Une PWA installée et en ligne reçoit donc les nouveaux fichiers dès qu'ils sont publiés, et le cache `parle-v1` se met à jour à chaque réponse réseau.
- Quand `sw.js` change (par exemple quand on ajoute un fichier à `COQUILLE`), le navigateur réinstalle le service worker : `install` refait `addAll`, puis `skipWaiting`, et `activate` fait `clients.claim`.
- Il n'est donc **pas nécessaire** de renommer le cache. `tests/socle.test.js` exige `parle-v1` : on le garde tel quel.

**Solution retenue : démonstration par un test, sans versionnement.**
- Ne pas changer `NOM_CACHE` ni la logique de `sw.js`. On peut seulement ajouter en tête un commentaire qui dit : « réseau d'abord : en ligne, l'app reçoit toujours les derniers fichiers ; si un jour on passe en cache d'abord, il faudra versionner NOM_CACHE ».
- Nouveau fichier `tests/sw.test.js`. Il charge le texte de `app/sw.js` dans un `vm.createContext` avec des faux `self` (`addEventListener`, `location.origin`, `skipWaiting`, `clients.claim`), `caches` (une `Map` par nom de cache, clés = URL), `fetch` et `URL`. Il vérifie :
  1. **En ligne** : le cache contient une ancienne version de `js/coeur/regles.js` et le réseau renvoie une nouvelle version. La réponse donnée à `respondWith` est la **nouvelle**, et le cache contient la nouvelle après coup.
  2. **Hors-ligne** (`fetch` rejette) : la réponse vient du cache.
  3. **Navigation hors-ligne** vers une page absente du cache : la réponse est `index.html`.
  4. **Autre origine** : `respondWith` n'est pas appelé.
  5. **`activate`** : supprime `parle-ancien` et garde `parle-v1` et un cache qui ne commence pas par `parle-`.
  6. **`install`** : appelle `addAll` avec la liste `COQUILLE` sur le cache `parle-v1`, puis `skipWaiting`.
- `tests/socle.test.js` n'est **pas** modifié.

## Hors périmètre
- Ne pas toucher `app/scenarios/`, ni `app/js/coeur/dialogue.js`, ni `app/js/ui/`.
- Ne pas changer le format des règles (pas de fonction dans `regles.js`, `correspondances` reste le seul champ optionnel) ni l'API de `Correcteur`. Les 16 règles non citées gardent leur comportement.
- Ne pas supprimer ni affaiblir de test. La seule assertion existante qui change est celle de la section 2, et elle est remplacée par une attente plus exigeante.
- Ne pas modifier `tickets/BOARD.md` ni `tickets/correcteur/`.

## Questions pour le router
1. **« explain me + groupe long »** : on garde `explain to me + groupe` (« Explain to me this problem »). Si l'on préfère ne rien corriger dans ce cas plutôt que de donner une phrase un peu lourde, il suffit de retirer `explain-me-groupe`.
2. **« make a picture »** : il n'est corrigé qu'avec « with my phone/camera ». Faut-il le corriger toujours, puisque la plupart du temps les francophones pensent à « faire une photo » ?
3. **Cache HTTP de GitHub Pages** (`max-age=600`) : en ligne, un fichier peut être servi périmé pendant au plus 10 minutes. On pourrait appeler `fetch(req, { cache: "no-cache" })` pour le revalider à chaque fois. Ce ticket ne le fait pas, pour ne pas changer la logique de `sw.js`. Faut-il un petit ticket à part ?
