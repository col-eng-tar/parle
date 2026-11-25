# Ticket correcteur — Corrections de grammaire hors-ligne pendant la conversation

**Zone : moteur** · **Mode : solo** · **Dépend de : dialogue-hors-ligne**

## Objectif
Comme Loora, signaler les erreurs juste après chaque réplique de l'élève : « Tu as dit X → on dit plutôt Y », avec une explication en français. En mode hors-ligne, cela se fait par des règles qui ciblent les erreurs typiques des francophones. Le déroulé du dialogue ne change pas : une réponse avec une faute fait quand même avancer la conversation.

## Avant de commencer
- Lire `CLAUDE.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. Les règles : `app/js/coeur/regles.js` → `Parle.Regles` (tableau de données)
Chaque règle : `{ id, motif, drapeaux, remplacement, explication, exemples: { faux, juste } }`.
- `motif` est une **chaîne** d'expression régulière, appliquée au texte d'origine (pas au texte normalisé), sur des mots entiers (`\b`), sans tenir compte de la casse (`drapeaux: "gi"`).
- `remplacement` peut utiliser `$1`, `$2`…
- `explication` : en français, en une phrase.
Au minimum ces 20 règles :

| id | faux | juste |
|----|------|-------|
| `age-have` | I have 20 years | I am 20 (years old) |
| `agree` | I am agree / I'm agree | I agree |
| `since-duree` | since 3 years / since two days | for 3 years / for two days |
| `dont-3e` | he don't / she don't / it don't | doesn't |
| `informations` | informations | information |
| `advices` | advices | advice |
| `explain-me` | explain me | explain to me |
| `make-photo` | make a photo | take a photo |
| `people-is` | people is | people are |
| `depend-of` | depend of / depends of | depend on / depends on |
| `the-most-of` | the most of | most of |
| `its-depend` | it's depend / it depend | it depends |
| `interesting-in` | I am interesting in / I'm interesting in | I am interested in |
| `do-you-can` | do you can | can you |
| `didnt-passe` | didn't went / saw / came / did / ate / took | didn't go / see / come / do / eat / take |
| `more-better` | more better | better |
| `discuss-about` | discuss about | discuss |
| `listen-music` | listen music | listen to music |
| `say-me` | say me | tell me |
| `assist-to` | assist to (a meeting / a class) | attend |

### 2. Le correcteur : `app/js/coeur/correcteur.js` → `Parle.Correcteur.corriger(texte, regles)`
- Il renvoie `[{ regle, original, corrige, explication }]` : `original` est le **morceau fautif** tel que l'élève l'a dit, et `corrige` son remplacement.
- Il ne renvoie pas deux fois la même règle pour une même phrase, et suit l'ordre d'apparition dans la phrase.
- Il ajoute aussi `phraseCorrigee` (la phrase entière, avec tous les remplacements), qu'il renvoie séparément : `corrigerPhrase(texte, regles)` → `{ corrections, phraseCorrigee }`.
- Si le texte est vide ou ne contient aucune faute, il renvoie `[]`, et `phraseCorrigee` est égale au texte.
- Il garde la majuscule du début si le morceau fautif commence la phrase.

### 3. Dans l'écran de conversation
- Après chaque réplique de l'élève, sous sa bulle, une petite carte orange s'affiche par correction : ~~original~~ → **corrige**, avec l'explication en dessous. S'il n'y a aucune correction, rien ne s'affiche (pas de « bravo » à chaque phrase).
- Les corrections de la séance sont gardées en mémoire (`corrections()` sur l'objet de la séance) pour le futur bilan. L'écran bilan affiche déjà leur nombre : « 3 corrections ».

### 4. Tests : `tests/correcteur.test.js`
- **Pour chaque règle** de `Parle.Regles` : `exemples.faux` donne au moins une correction avec cette règle, et `exemples.juste` n'en donne **aucune** (avec toutes les règles).
- Ces phrases correctes ne donnent aucune correction : « I have two brothers », « I've lived here since 2019 », « I agree with you », « It depends on the weather », « Can you help me? », « I didn't go out », « Most people are nice ».
- « I have 20 years and I am agree » → 2 corrections, dans l'ordre (`age-have` puis `agree`), et `phraseCorrigee` = « I am 20 and I agree ».
- La majuscule est gardée : « Explain me this » → `phraseCorrigee` = « Explain to me this ».
- Le texte vide donne `[]`.
- Les données de `regles.js` ne contiennent aucune fonction, et chaque `motif` est une expression régulière valide.

## Hors périmètre
- Pas de correction d'orthographe générale ni de dictionnaire.
- Pas de note de prononciation (ticket `repetition`), ni de sauvegarde (ticket `bilan-progression`).
- Le moteur de dialogue (`dialogue.js`) n'est pas modifié dans son comportement : ses tests restent identiques.
