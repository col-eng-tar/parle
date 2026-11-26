# Ticket scenarios-motscles-2 — Mots-clés, deuxième passe

**Zone : contenu** · **Mode : solo** · **Dépend de : scenarios-motscles**

## Objectif
Deuxième passe sur les `motsCles` des scénarios de base, après `scenarios-motscles`. On corrige des réponses naturelles qui ne sont pas reconnues (faux négatifs) et des réponses hors sujet qui font avancer la conversation (faux positifs). Tout se fait **sans changer le moteur**. On ne modifie que des `motsCles` : la structure (étapes, attentes, ordre des attentes, `suite`), les `tuteur`, `aide`, `modele`, `reaction`, `sinon`, `ia` et `vocabulaire` restent identiques.

## Avant de commencer
- Lire `CLAUDE.md`, `docs/FORMAT-SCENARIO.md`, `tickets/scenarios-motscles/rd.md` (le contexte de la première passe) et ce ticket en entier. Lancer `node tests/run.js` (doit passer).
- Lire `app/js/coeur/dialogue.js` (`normaliser`, `contient`, `correspond`), **sans le modifier**. Rappel :
  - minuscules, ponctuation retirée, apostrophes typographiques remplacées par `'` ;
  - un mot-clé correspond s'il apparaît en **mots entiers** dans la réponse ;
  - les attentes sont testées **dans l'ordre**, et la première qui correspond gagne.
- Les contraintes de la première passe restent valables : `motsCles` non vides, au moins 3 mots-clés par attente, aucun mot-clé d'une seule lettre après normalisation, le `modele` de chaque étape déclenche une attente, et `sc-week-end` garde au moins une attente avec 3 verbes parmi `went`, `visited`, `watched`, `played`, `stayed`, `saw`, `had`, `met`.
- **Tous les cas de `tickets/scenarios-motscles/eval.md` doivent toujours donner le même résultat** (70 cas).

## Ce qu'il faut faire
Les listes « ajouter » sont un **minimum** (elles ont été essayées avec le moteur actuel : les 70 cas de la première passe et tous les cas de `eval.md` passent). Le worker peut ajouter d'autres variantes naturelles si aucun cas ne change de résultat. « Retirer » veut dire retirer ce mot-clé **seul** : il peut rester dans un mot-clé plus long.

### 1. `sc-cafe`
- **e1** (boisson), attente 0 :
  - retirer `i'd like`, `i would like` et `can i have`. Aujourd'hui, « I'd like to pay », « Can I have the menu? » ou « I would like to sit down » font avancer à l'étape suivante (« Good choice! ») ;
  - ajouter des noms de boissons, pour que « I'd like a lemonade » reste reconnu : `coke`, `cola`, `soda`, `lemonade`, `milk`, `decaf`, `a cup of`, `a glass of`, `a bottle of`.
- **e4a** et **e4b** (quelque chose à manger) :
  - attente 0 : retirer `i'd like`, `i would like`, `i'll have` et `can i have`. Ajouter `i'd like a`, `i'd like an`, `i'd like some`, `i would like a`, `i would like an`, `i would like some`, `i'll have a`, `i'll have an`, `i'll have some`, `can i have a`, `can i have an`, `can i have some`, `could i have a`, `could i have some`, et les aliments `donut`, `doughnut`, `bagel`, `toast`, `biscuit`, `pastry`, `salad`, `soup`, `pie`. Ainsi, « I'll have nothing, thanks » est pris par l'attente 1 (« No problem. ») et non plus par l'attente 0 (« Good idea, they're fresh today. »).
  - attente 1 (refus) : ajouter `not hungry`, `i'm full`, `i'm fine`, `i'm good`, `i'm ok`, `i'm okay`, `nothing for me`.
- **e6** (reçu), attente 0 : ajouter `no receipt`, `don't need`, `don't want`, `not needed`, `i'd like a receipt`, `i would like a receipt`, `can i have a receipt`, `can i have one`.

### 2. `sc-se-presenter`
- **e2** (âge), attente 0 : « I have 20 euros » est aujourd'hui accepté comme un âge, parce que les nombres `15` à `60` sont des mots-clés seuls.
  - Retirer les 46 mots-clés `15` … `60` seuls.
  - Pour chaque nombre N de 15 à 60, ajouter `i'm N`, `i am N` et `N years` (`N years` garde « I have 20 years », que le correcteur corrige ensuite en « I am 20 »).
  - Garder `years old`, `year old`, `my age is` et les nombres en lettres (`sixteen` … `fifty`).
  - Conséquence acceptée : un nombre en chiffres **seul** (« 20 ») n'est plus reconnu. Voir la question 1.
- **e4** (étudiant ou travail), attente 1 (`suite: e5b`) : « I am a teacher » tombe aujourd'hui dans le `sinon`. Ajouter des métiers courants : `teacher`, `nurse`, `doctor`, `developer`, `manager`, `designer`, `cashier`, `waiter`, `waitress`, `chef`, `cook`, `driver`, `mechanic`, `electrician`, `secretary`, `accountant`, `lawyer`, `farmer`, et `i teach`. L'ordre des attentes ne change pas : « I'm a student » va toujours en `e5a`.

### 3. `sc-entretien-stage`
- **e5** (qualité), attente 0 : ajouter `hard worker`, `i work hard`, `good worker`.
- **e6** (question à la recruteuse), attente 0 : ajouter `what time`, `where is`, `where will`, `where do`, `where does`, `where would`, `how much`, `do i`, `do we`, `will there`, `would there`, `is it`, `is the`, `are the`, `does the`, `why do`, `why did`, `why is`, `should i`.
  - Ne pas ajouter `why`, `where`, `which` ni `how` **seuls** : « I don't know why » et « I don't know how » doivent rester dans le `sinon`.

### 4. `sc-week-end`
- **e1** (ce qu'on a fait), attente 1 (`suite: e2b`, à la maison) : ajouter `had lunch`, `had dinner`, `had breakfast`, `had brunch`, `had a barbecue`, `had a meal`.
  - Choix retenu : un repas va dans la branche calme, comme « I spent time with family » dans la première passe. Comme l'attente 0 est testée en premier, « I had lunch at a restaurant » va toujours en `e2a` (grâce à `restaurant`).
- **e3b** (le meilleur moment), attente 0 : « The food was great » tombe aujourd'hui dans le `sinon`. Ajouter `the food`, `the meal`, `the dinner`, `the lunch`, `the view`, `the music`.
  - Ne pas ajouter `was great`, `was amazing` ni `it was` : « It was great » et « I enjoyed it » répondent à e3, et doivent rester dans le `sinon` de e3b (cas de la première passe).

### 5. Ce qui relève du moteur : ne pas traiter ici
- Les formes longues des négations (« does not », « is not », « cannot »…) contre les formes courtes (« doesn't », « isn't », « can't »…) : par exemple « The internet does not work » dans `sc-support-technique` e1. Ce cas relève du ticket moteur `normaliser-negations`. **Ne pas** le contourner en ajoutant des mots-clés comme `internet does not work`.
- Si un autre cas semble demander une évolution du moteur, il faut s'arrêter et le signaler au router.

### 6. Vérifier et livrer le script
- Pour chaque fichier modifié : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`. Puis `node tests/run.js`.
- Écrire un script Node qui joue **tous** les cas des tableaux de `tickets/scenarios-motscles/eval.md` **et** de `tickets/scenarios-motscles-2/eval.md` avec `Parle.Dialogue.correspond`, en lisant directement les lignes des tableaux (format `| scénario | étape | phrase | résultat |`), et qui affiche `N cas, 0 KO`.
- Le mettre dans `tickets/scenarios-motscles-2/verif.js` ou dans le rapport au router. **Pas dans `tests/`** : c'est la zone moteur.

## Hors périmètre
- Ne modifier que `app/scenarios/sc-cafe.js`, `sc-se-presenter.js`, `sc-entretien-stage.js` et `sc-week-end.js` (et `tickets/scenarios-motscles-2/` pour le script). Pas de changement de `sc-support-technique.js`, d'`app/scenarios/index.js`, d'`app/js/`, de `docs/` ni de `tests/`.
- Pas de nouvelle étape, pas d'attente ajoutée, retirée ou déplacée, pas de `suite` modifiée, pas de changement de `tuteur`, `aide`, `modele`, `reaction`, `sinon`, `ia` ou `vocabulaire`. Pas de nouveau champ.
- Les autres faux positifs relevés dans la question 5 de `tickets/scenarios-motscles/rd.md` (`school` seul en `sc-se-presenter` e4, `here` seul en `sc-cafe` e3, `didn't`, `one` et `good` en `sc-support-technique`…) ne sont pas traités ici.
- Ne pas modifier `tickets/BOARD.md`.

## Questions pour le router
1. **« 20 » seul** (`sc-se-presenter` e2) : en retirant les nombres seuls, une réponse très courte en chiffres (« 20 », ce que la reconnaissance vocale peut écrire pour « Twenty. ») n'est plus acceptée : le `sinon` propose « I'm ... years old. ». C'est le prix pour refuser « I have 20 euros ». Les nombres en lettres seuls restent acceptés, donc « I have twenty euros » au clavier passe encore. À confirmer.
2. **Repas du week-end** (`sc-week-end` e1) : « I had lunch/dinner with … » va dans la branche calme (`e2b`), sauf si la phrase contient un lieu de sortie (`restaurant`, `beach`…). À confirmer.
