# Ticket sc-NOM — Nouveau scénario : « TITRE »

**Zone : contenu** · **Mode : solo** · **Dépend de : scenarios-de-base**

> Mode d'emploi : copie ce dossier en `tickets/sc-nom/`, remplace tout ce qui est en MAJUSCULES, puis ajoute la ligne dans BOARD.md (statut `draft`).

## Objectif
Ajouter le scénario `sc-NOM` dans `app/scenarios/sc-NOM.js`, entièrement en données, au format de `docs/FORMAT-SCENARIO.md`, et l'ajouter à la fin de `app/scenarios/index.js`.

## Avant de commencer
- Lire `CLAUDE.md` et `docs/FORMAT-SCENARIO.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire
- **Niveau** : DEBUTANT | INTERMEDIAIRE | AVANCE
- **Le tuteur joue** : RÔLE
- **Ce que l'élève doit dire** : LISTE DES INFORMATIONS À DONNER
- Entre 6 et 10 étapes, plus l'étape de fin, avec au moins un embranchement. Des répliques courtes (≤ 20 mots en débutant, ≤ 30 sinon) qui se terminent par une question, une `aide` en français, un `modele` qui déclenche une attente, au moins 3 mots-clés par attente, et de 5 à 8 entrées de `vocabulaire`.
- Remplir `ia.role`, `ia.objectif` et `ia.premiereReplique`, en anglais.

## Hors périmètre
- Interdit de modifier quoi que ce soit en dehors d'`app/scenarios/`.
- Pas de nouveau champ. S'il en faut un, il faut s'arrêter et le signaler au router.
