# Ticket bilan-progression — Bilan de fin de séance, historique et série de jours

**Zone : moteur** · **Mode : solo** · **Dépend de : repetition**

## Objectif
Comme le « lesson summary » de Loora : à la fin d'une conversation, on voit ce qu'on a dit, ses erreurs corrigées et les mots à retravailler. Chaque séance est enregistrée **sur le téléphone** (pas de compte ni de serveur), et l'accueil affiche la série de jours d'affilée et les erreurs les plus fréquentes.

## Avant de commencer
- Lire `CLAUDE.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. Logique : `app/js/coeur/progression.js` → `Parle.Progression.creer(stockage, horloge)`
`stockage` est un objet `Parle.Stockage` ; `horloge` est une fonction qui renvoie un `Date` (par défaut `() => new Date()`). Le test passe une fausse horloge.
- `enregistrerSeance(seance)` : `seance` = `{ scenarioId, mode: "hors-ligne"|"ia", repliques, mots, corrections: [{regle?, original, corrige, explication}], motsARetravailler: [string], dureeSecondes }`. Elle ajoute `date` (ISO, prise sur `horloge`) et `id` (unique), puis l'enregistre sous la clé `seances`. On garde les **200** dernières séances au plus (les plus anciennes sont supprimées). Elle renvoie la séance enregistrée.
- `seances()` → la liste, de la plus récente à la plus ancienne.
- `serie()` → le nombre de **jours calendaires consécutifs** avec au moins une séance, en heure locale, qui finit aujourd'hui **ou hier**. Si la dernière séance date d'avant-hier, la série vaut 0.
- `erreursFrequentes(n = 3)` → `[{ cle, original, corrige, explication, fois }]`, triées par `fois` décroissant, sur les 30 derniers jours. La `cle` vaut `regle` si elle existe, sinon `corrige` en minuscules (pour les corrections de l'IA).
- `totaux()` → `{ seances, mots, minutes }` (les minutes sont arrondies à l'unité inférieure).
- `effacerTout()`.

### 2. Écran bilan (`#ecran-bilan`), affiché à la fin d'une conversation
- En haut : le titre du scénario, et 3 chiffres : répliques, mots dits, durée (« 4 min »).
- « Tes corrections » : la liste des corrections de la séance (~~original~~ → **corrigé** + explication), chacune avec le bouton « 🔁 Répéter » du ticket `repetition`. Sans correction : « Aucune erreur repérée, bravo ! ».
- « Mots à retravailler » : des pastilles. Un appui fait dire le mot lentement.
- La conversation complète, repliée (`<details>`).
- Des boutons « Rejouer ce scénario » et « Accueil ».
- La séance est enregistrée **une seule fois** à l'ouverture du bilan, même si on recharge la page ou si on revient en arrière.

### 3. Accueil
- En haut, une bannière : « 🔥 3 jours d'affilée » (ou « Commence ta série aujourd'hui ! » si la série vaut 0), et la ligne « 12 séances · 845 mots ». Le singulier est respecté : « 🔥 1 jour d'affilée », « 1 séance · 1 mot ».
- Si `erreursFrequentes(3)` n'est pas vide : un encadré « Tes erreurs fréquentes », avec original → corrigé.
- Un lien « Historique » vers une liste simple des 20 dernières séances (date, scénario, mots, nombre de corrections). Elle peut se trouver dans l'écran réglages ou dans un 5ᵉ écran `#historique`, au choix du worker (avec mise à jour de `COQUILLE` si un fichier est ajouté).

### 4. Réglages
Un bouton « Effacer ma progression » demande une confirmation dans la page (pas d'`alert`/`confirm` du navigateur), puis appelle `effacerTout()`.

### 5. Tests : `tests/progression.test.js`
Avec un faux stockage (`Map`) et une fausse horloge :
- l'enregistrement puis la relecture donnent la même séance avec `date` et `id`, et `seances()` est triée de la plus récente à la plus ancienne ;
- 205 séances enregistrées → 200 gardées, et ce sont les plus récentes ;
- `serie()` : séances lundi, mardi et mercredi, et aujourd'hui = mercredi → 3 ; aujourd'hui = jeudi → 3 ; aujourd'hui = vendredi → 0 ; deux séances le même jour comptent pour un ; un trou mardi donne 1 si aujourd'hui = mercredi ;
- `serie()` à cheval sur minuit en heure locale : une séance à 23 h 50 et une à 0 h 10 le lendemain → 2 jours ;
- `erreursFrequentes` : tri par fréquence, une correction vieille de 31 jours est ignorée, et les corrections sans `regle` sont regroupées par `corrige` ;
- `totaux()` et `effacerTout()`.

## Hors périmètre
- Aucun compte, serveur ou synchronisation entre appareils, et aucun export.
- Pas de graphique (on garde des chiffres et des listes).
- Aucune modification de `dialogue.js`, `correcteur.js`, `regles.js` ni `prononciation.js`.
