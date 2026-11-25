# Ticket scenarios-motscles — Resserrer les mots-clés des 5 scénarios de base

**Zone : contenu** · **Mode : solo** · **Dépend de : scenarios-de-base**

## Objectif
Le moteur déclenche une attente dès qu'**un seul** mot-clé apparaît en mots entiers dans la réponse (voir « Règle de correspondance » dans `docs/FORMAT-SCENARIO.md`). Des mots trop courts ou trop courants comme « please », « yes », « i'm » ou « it's » font avancer la conversation sur des réponses hors sujet (faux positifs). À l'inverse, des réponses naturelles ne sont pas reconnues (faux négatifs). Il faut corriger les `motsCles` des 5 scénarios, **sans aucun changement du moteur**. La structure (étapes, embranchements, `suite`), le `vocabulaire`, les `tuteur`, les `aide`, les `modele` et les `reaction` restent inchangés. On ne change un `sinon` que dans les cas listés à la section 3.

## Avant de commencer
- Lire `CLAUDE.md`, `docs/FORMAT-SCENARIO.md` et ce ticket en entier. Lancer `node tests/run.js` (doit passer).
- Lire `app/js/coeur/dialogue.js` (`normaliser`, `contient`, `correspond`), **sans le modifier**. Ce qu'il faut retenir :
  - minuscules, ponctuation retirée (le tiret devient une espace : « twenty-two » → « twenty two ») ;
  - un mot-clé correspond s'il apparaît en **mots entiers** ;
  - les attentes sont testées **dans l'ordre**, et la première qui correspond gagne.
- Contraintes du validateur et du ticket `scenarios-de-base`, qui restent valables :
  - chaque attente garde des `motsCles` non vides, une `reaction` et une `suite` existante ;
  - le `modele` de chaque étape doit toujours déclencher une attente ;
  - aucun mot-clé d'une seule lettre, après normalisation ;
  - au moins 3 mots-clés par attente ;
  - `sc-week-end` garde au moins une attente avec 3 verbes au prétérit parmi `went`, `visited`, `watched`, `played`, `stayed`, `saw`, `had`, `met`.

## Ce qu'il faut faire
Les listes « ajouter » sont un **minimum conseillé** (chaque ajout a été testé avec le moteur actuel). Le worker peut ajouter d'autres variantes naturelles, si aucun cas de `eval.md` ne change de résultat. « Retirer » veut dire retirer ce mot-clé **seul** : il peut rester à l'intérieur d'un mot-clé plus long.

### 1. `sc-cafe`
- **e1** (boisson), attente 0 : ajouter `flat white`, `espresso`, `mocha`, `chai`, `smoothie`, `milkshake`.
- **e3** (sur place / à emporter), attente « sur place » (`suite: e4a`) : ajouter `inside`, `in here`, `eat here`, `drink here`, `have it here`. L'ordre des attentes ne change pas.
- **e4a** et **e4b** (quelque chose à manger), attente 0 : retirer `yes` et `please`. Ajouter `yes please`, `i'd like`, `i would like`, `i'll have`, `can i have`. L'attente 1 (`no`, `no thanks`…) ne change pas.
- **e6** (reçu) : retirer `yes`, `no`, `please`, `thanks`, `thank you`. La liste devient : `yes please`, `yes thank you`, `yes thanks`, `yes i would`, `sure`, `receipt please`, `i'd like one`, `i would like one`, `no thanks`, `no thank you`, `no need`, `i don't need`, `i'm fine`, `i'm good`. On garde une seule attente vers `e7`.

### 2. `sc-se-presenter`
- **e1** (prénom) : retirer `i'm` et `i am`. Ajouter `my name's`, `name is`, `i'm called`, `i am called`, `people call me`.
- **e2** (âge) : retirer `i'm` et `i am`. Ajouter les nombres en lettres `sixteen`, `seventeen`, `eighteen`, `nineteen`, `twenty`, `thirty`, `forty`, `fifty`, et les nombres en chiffres de `15` à `60`. La reconnaissance vocale écrit souvent « I'm 20 ».
- **e3** (ville) : retirer `from`. Ajouter `i come from`, `i live near`, `i live close to`, `i'm living in`, `i am living in`.
- **e4** (étudiant ou travail), attente « travail » (`suite: e5b`) : retirer `work`, `working` et `job`. Ajouter `i work`, `i'm working`, `i am working`, `i have a job`, `i've got a job`. On garde `engineer`, `technician` et `employed`.

### 3. `sc-support-technique`
- **e1** (la panne) : retirer `internet` et `connection`. Ajouter `no internet`, `internet is down`, `internet doesn't work`, `internet isn't working`, `internet is not working`, `internet problem`, `problem with my internet`, `connection is down`, `no connection`, `lost my connection`, `lost the connection`, `connection problem`, `problem with my connection`, `problem with the connection`.
- **e5a** et **e5b** (numéro client) : retirer `it's` et `it is`.
- **e6** (rendez-vous jeudi), attente « accepte » (`suite: e7`) : ajouter `thursday works`, `thursday morning works`, `thursday is fine`, `thursday is good`, `thursday is perfect`, `thursday's fine`, `thursday's good`. L'attente « refuse » (`suite: e6b`) reste en premier.
- **e7** (autre chose ?) : retirer `yes`, `thank you` et `thanks`. Ajouter `no thanks`, `no thank you`, `nothing else`, `that's everything`, `all good`, `i'm good`, `bye`, `goodbye`.
- `sinon` de **e7**, à changer parce que « Thank you » seul n'est plus accepté : « Sorry, do you need anything else? Try: No, that's all, thank you. »

### 4. `sc-entretien-stage`
- **e1** (se présenter) : retirer `i'm` et `i am`. Ajouter `my name's`, `name is`, `i'm a student`, `i am a student`, `i'm studying`, `i am studying`, `i study`, `years old`.
- **e5** (qualité) : retirer `i'm`, `i am` et `good at`. Ajouter `i'm good at`, `i am good at`, `motivated`, `serious`, `creative`, `rigorous`, `autonomous`, `independent`, `punctual`, `friendly`, `careful`, `my best quality`, `my main quality`, `i learn quickly`, `i learn fast`, `fast learner`.
- **e6** (question à la recruteuse) : remplacer **toute** la liste par des débuts de question : `what will`, `what would`, `what is`, `what's`, `what are`, `what does`, `what kind`, `how many`, `how long`, `how does`, `how do`, `when will`, `when do`, `when does`, `who will`, `who is`, `who would`, `can you tell`, `could you tell`, `can i`, `could i`, `will i`, `would i`, `is there`, `are there`, `do you have`, `do you use`, `do you offer`, `do you work`, `i'd like to know`, `i would like to know`.

### 5. `sc-week-end`
- **e1** (ce qu'on a fait) : `had` est dans les deux attentes. « I had a nap at home » part donc dans la branche « sortie », parce que l'attente 0 est testée en premier.
  - Attente 0 (`suite: e2a`, sortie) : retirer `had`. Ajouter `hung out`, `went out`, `beach`, `park`, `cinema`, `restaurant`, `party`, `concert`.
  - Attente 1 (`suite: e2b`, à la maison) : retirer `had`. Ajouter `had a nap`, `had a rest`, `had a lazy`, `had a quiet`, `spent time`, `took it easy`, `chilled`.
  - Choix retenu : « I spent time with family » va dans la branche calme (`e2b`).
- **e3** (ton avis) : ajouter `had a good time`, `had a great time`, `had fun`, `good time`, `great time`, `it was nice`, `really nice`.
- **e3b** (le meilleur moment) : retirer `i liked`, `when i`, et aussi `i loved` et `i enjoyed`. Ces deux derniers posent le même problème : « I enjoyed it » répond à e3, pas à e3b. Ajouter `i loved the`, `i enjoyed the`, `my favourite part`, `my favorite part`, `the best thing`, `the highlight`.
- **e5** (se voir la semaine prochaine) : retirer `no sorry` et `maybe`. Ajouter `maybe next week`, `maybe another time`, `maybe later`, `another time`, `i'm busy`, `i'm not free`, `i have plans`, `sorry i can't`, `no thanks`, `no thank you`.
- `sinon` de **e5**, à changer : il demande « yes or no? », alors que « No » seul n'est pas reconnu. Nouveau texte : « Sorry, would you like to meet up? Try: Sure! Or: Sorry, I'm busy. »

### 6. Autres `sinon` à changer dans `sc-cafe`
- **e4a** et **e4b** : « Sorry, what would you like to eat? Try: A muffin, please. Or: No, thank you. » (« Yes » seul n'est plus accepté).
- **e6** : « Sorry, do you want a receipt? Try: Yes, please. Or: No, thank you. » (« yes or no » seul n'est plus accepté).

### 7. Vérifier et livrer le script
- Pour chaque fichier : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`. Puis `node tests/run.js`.
- Écrire un script Node de vérification qui joue tous les cas de `eval.md` avec `Parle.Dialogue.correspond` (voir le modèle en tête d'`eval.md`) et affiche `N cas, 0 KO`.
- Mettre ce script **dans le rapport** au router, en bloc de code, ou dans `tickets/scenarios-motscles/verif.js`. **Pas dans `tests/`** : c'est la zone moteur.

## Hors périmètre
- Interdit de modifier quoi que ce soit en dehors des 5 fichiers `app/scenarios/sc-*.js` (et de `tickets/scenarios-motscles/` pour le script facultatif). Pas de changement d'`app/scenarios/index.js`, de `app/js/`, de `docs/` ni de `tests/`.
- Pas de nouvelle étape, pas de nouvel embranchement, pas de `suite` modifiée, pas d'attente ajoutée ou retirée, pas de changement de `tuteur`, `aide`, `modele`, `reaction` ou `vocabulaire`. Pas de `sinon` modifié en dehors des 5 cas listés aux sections 3, 5 et 6.
- Pas de nouveau champ. Si une correction semble demander une évolution du moteur (par exemple reconnaître un nombre en chiffres quelconque), il faut s'arrêter et le signaler au router.
- Ne pas modifier `tickets/BOARD.md`.

## Questions pour le router
1. **« Yes » / « No » seuls en débutant** (`sc-cafe` e4a/e4b/e6) : ce ticket les refuse, comme demandé, et le `sinon` propose alors une réponse complète. C'est plus exigeant pour un débutant. Faut-il plutôt garder `no` (déjà accepté en e4a/e4b) et accepter aussi `yes` seul en e6 ?
2. **« I'm Colin »** (`sc-se-presenter` e1, `sc-entretien-stage` e1) : en retirant `i'm` et `i am`, cette réponse naturelle tombe dans le `sinon`, qui propose « My name is … ». Le moteur ne sait pas reconnaître un prénom. Ce faux négatif est accepté ici.
3. **Numéro client en chiffres** (`sc-support-technique` e5a/e5b) : « It's 4279 » n'est plus reconnu, alors que « My customer number is 4279 » et « four two seven nine » le sont toujours. Faut-il un ticket moteur, par exemple un mot-clé spécial « contient un nombre » ?
4. **« No, I don't have any questions »** (`sc-entretien-stage` e6) : la réponse n'est pas acceptée, parce que l'étape sert à faire poser une question. C'est un choix pédagogique, à confirmer.
5. **Autres faux positifs repérés, non traités ici** (même méthode, ticket séparé si besoin) :
   - `sc-support-technique` :
     - e4 : `didn't` prend « Yes, but it didn't work » pour un « pas encore » ;
     - e5a/e5b : `one` est dans « I don't have one » ;
     - e6 : `good` est dans « Thursday isn't good » ;
     - e1 : `wifi` est seul ;
   - `sc-se-presenter` e4 : `school` est dans « I finished school » ;
   - `sc-cafe` :
     - e1 : `i'd like` et `can i have` sont trop larges ;
     - e3 : `here` est seul.
