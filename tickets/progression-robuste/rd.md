# Ticket progression-robuste — Ignorer les séances invalides dans progression.js

**Zone : moteur** · **Mode : solo** · **Dépend de : bilan-progression**

## Objectif
Si le stockage `parle.seances` contient un élément invalide (par exemple `[null]` après une écriture ratée ou une modification à la main), l'écran « Suivi » plante : `serie()`, `totaux()` et `erreursFrequentes()` lèvent une `TypeError`. Il faut que `app/js/coeur/progression.js` **ignore** silencieusement ces entrées dans toutes les fonctions qui lisent les séances. Le comportement avec des données valides ne change pas, et l'API publique (`Parle.Progression.creer`, `MAX_SEANCES` et les 6 méthodes) reste la même.

## Avant de commencer
- Lire `CLAUDE.md` et ce ticket en entier, puis lancer `node tests/run.js` (doit passer).
- Lire `app/js/coeur/progression.js`, `app/js/coeur/stockage.js` et `tests/progression.test.js`.
- Constat sur `main` (stockage simulé, horloge au 5 janvier 2026 à 12 h) :
  - `[null]` : `serie()`, `erreursFrequentes()` et `totaux()` lèvent `TypeError: Cannot read properties of null` ;
  - une séance valide avec `corrections: [null]` : `erreursFrequentes()` lève `TypeError` (lecture de `regle`) ;
  - une séance valide avec `corrections: "x"` : `erreursFrequentes()` lève `TypeError` (`forEach is not a function`) ;
  - `["abc"]`, `[5]`, `[{}]`, `[{"date":"x"}]` ne plantent pas, mais `totaux().seances` les compte (1 au lieu de 0) et `seances()` les renvoie.

## Ce qu'il faut faire

### 1. Une seule définition de « séance valide »
Ajouter dans `progression.js` une fonction privée (non exportée), par exemple `seanceValide(s)`. Une séance est valide si et seulement si :
- `s` est un objet non `null` et n'est pas un tableau ;
- `typeof s.date === "string"` ;
- `new Date(s.date)` est une date valide (`!isNaN(...getTime())`).

Exemples invalides : `null`, `undefined`, `"abc"`, `5`, `[]`, `{}`, `{ "date": "x" }`, `{ "date": 12345 }` (une date en nombre n'est pas acceptée : `enregistrerSeance` écrit toujours une chaîne ISO).

### 2. Filtrer à la lecture
- `toutes()` renvoie la liste stockée **filtrée** par `seanceValide` (elle renvoie déjà `[]` si la valeur stockée n'est pas un tableau).
- Conséquences attendues, sans autre code spécial :
  - `seances()` ne renvoie que des séances valides (de la plus récente à la plus ancienne, comme avant) ;
  - `serie()` et `totaux()` ignorent les entrées invalides (`totaux().seances` = nombre de séances valides) ;
  - `enregistrerSeance()` repart de la liste filtrée : les entrées invalides disparaissent du stockage à la prochaine séance enregistrée. La limite `MAX_SEANCES` s'applique aux séances valides.

### 3. Corrections invalides dans `erreursFrequentes()`
- Si `s.corrections` n'est pas un tableau, la séance ne compte aucune correction.
- Chaque élément `c` de `corrections` qui n'est pas un objet non `null` est ignoré.
- Le reste (fenêtre de 30 jours, regroupement par `regle` puis par `corrige` en minuscules, tri stable, `n` par défaut à 3) ne change pas.

### 4. `totaux()`
- `mots` et `dureeSecondes` non numériques comptent déjà pour 0 (`Number(x) || 0`) : garder ce comportement.

### 5. Tests (dans `tests/progression.test.js`, en **ajout**)
Ajouter au moins ces tests, avec le stockage simulé déjà présent dans le fichier (`fauxBackend`) en écrivant directement la clé `parle.seances` avant de créer la progression :
1. `'[null]'` : aucune fonction ne lève d'exception ; `serie()` → 0, `totaux()` → `{ seances: 0, mots: 0, minutes: 0 }`, `seances()` → `[]`, `erreursFrequentes()` → `[]`.
2. `'"abc"'` (pas un tableau) : mêmes résultats qu'en 1.
3. Liste mélangée : `null`, `"abc"`, `5`, `[]`, `{}`, `{"date":"x"}`, `{"date":12345}`, puis une séance valide du jour (`mots: 7`, `dureeSecondes: 120`, `corrections: [null, "x", {"regle":"r1","original":"a","corrige":"b"}]`). Résultats : `serie()` → 1, `totaux()` → `{ seances: 1, mots: 7, minutes: 2 }`, `seances().length` → 1, `erreursFrequentes()` → un seul groupe `r1` avec `fois: 1`.
4. Une séance valide avec `corrections: "x"` : `erreursFrequentes()` → `[]`, sans exception.
5. Stockage `[null, <séance valide d'hier>]`, puis `enregistrerSeance(...)` aujourd'hui : le stockage contient exactement 2 séances, toutes avec une `date` chaîne, et `serie()` → 2.

## Hors périmètre
- Ne modifier que `app/js/coeur/progression.js` et `tests/progression.test.js`. Pas de changement dans `app/js/ui/` (même si `suivi.js` et `conversation.js` lisent `s.corrections` : ils reçoivent désormais des séances valides), ni dans `stockage.js`, ni dans `app/scenarios/`.
- Pas de nouvelle méthode publique, pas de changement de format des séances enregistrées, pas de migration du stockage au chargement (le nettoyage se fait seulement à la prochaine écriture).
- Ne supprimer ni modifier aucun test existant.
- Ne pas modifier `tickets/BOARD.md`.
