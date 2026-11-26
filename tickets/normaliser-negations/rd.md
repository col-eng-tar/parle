# Ticket normaliser-negations — Négations longues et courtes équivalentes dans Dialogue.correspond

**Zone : moteur** · **Mode : solo** · **Dépend de : correcteur-v2**

## Objectif
Aujourd'hui, « The internet does not work » n'est pas reconnu par `sc-support-technique` e1, qui attend `internet doesn't work`, alors que c'est la même phrase. Il faut que `Dialogue.correspond` traite comme identiques les négations longues (« does not », « is not », « cannot »…) et courtes (« doesn't », « isn't », « can't »…), **des deux côtés** : la réponse de l'utilisateur et les mots-clés. Aucun scénario ne doit changer, et aucune réponse aujourd'hui reconnue ne doit cesser de l'être. `Dialogue.normaliser` garde exactement son comportement actuel (il sert aussi à compter les mots d'une séance).

## Avant de commencer
- Lire `CLAUDE.md` et ce ticket en entier, puis lancer `node tests/run.js` (doit passer).
- Lire `app/js/coeur/dialogue.js`, `tests/dialogue.test.js`, la section « Règle de correspondance des mots-clés » de `docs/FORMAT-SCENARIO.md`, et `app/js/coeur/validation-scenario.js` (il appelle `Dialogue.correspond` pour vérifier que le `modele` déclenche une attente : il profitera du changement sans modification).
- `normaliser` est aussi utilisé par `app/js/ui/conversation.js` et par `creer().repondre` pour compter les mots : il ne doit **pas** changer.

## Ce qu'il faut faire

### 1. Nouvelle fonction `normaliserNegations(texte)`
Dans `app/js/coeur/dialogue.js`, ajouter une fonction pure, exportée dans `Dialogue` (`Dialogue.normaliserNegations`). Elle prend un texte **déjà passé par `normaliser`** (minuscules, apostrophe `'` droite, mots séparés par une seule espace) et renvoie la forme canonique :
- forme canonique = la forme **longue**, mot par mot (on découpe sur les espaces, on remplace des mots entiers seulement) :
  - `don't` → `do not`, `doesn't` → `does not`, `didn't` → `did not` ;
  - `isn't` → `is not`, `aren't` → `are not`, `wasn't` → `was not`, `weren't` → `were not` ;
  - `haven't` → `have not`, `hasn't` → `has not`, `hadn't` → `had not` ;
  - `couldn't` → `could not`, `shouldn't` → `should not`, `wouldn't` → `would not`, `mustn't` → `must not`, `needn't` → `need not`, `mightn't` → `might not` ;
  - formes irrégulières : `won't` → `will not`, `shan't` → `shall not` ;
- **exception** : `can't`, `cannot` et `can not` (deux mots) deviennent tous `cannot`, en **un seul mot**. Ainsi, un mot-clé `i can` ne correspond pas à « I can't ».
- Les autres mots restent tels quels. Exemples : `normaliserNegations("the internet doesn't work")` → `"the internet does not work"` ; `normaliserNegations("i can not connect")` → `"i cannot connect"` ; `normaliserNegations("i don't know")` → `"i do not know"` ; `normaliserNegations("")` → `""`.

### 2. L'utiliser dans `correspond` (et donc `contient`)
- La réponse est normalisée une fois : `normaliserNegations(normaliser(texte))`.
- Chaque mot-clé est normalisé de la même façon : `normaliserNegations(normaliser(motCle))`.
- Le reste ne change pas : mots entiers, attentes testées dans l'ordre, la première qui correspond gagne, `-1` si rien.
- Conséquence connue et acceptée : un mot-clé qui finit par un auxiliaire correspond aussi à sa négation (`i do` correspond à « I don't », `i will` à « I won't »). À écrire en commentaire au-dessus de `normaliserNegations`.

### 3. Documentation
Dans `docs/FORMAT-SCENARIO.md`, section « Règle de correspondance des mots-clés », ajouter une phrase : les négations courtes et longues sont équivalentes (« doesn't » = « does not », « isn't » = « is not », « won't » = « will not », « can't » = « cannot » = « can not »…), dans la réponse comme dans les mots-clés. Donc un seul des deux suffit dans `motsCles`.

### 4. Tests (dans `tests/dialogue.test.js`, en **ajout**)
- Un test de `normaliserNegations` avec au moins les 4 exemples de la section 1, plus `won't`, `isn't`, `aren't` et `haven't`.
- Un test de `correspond` qui reprend les cas de `eval.md` (sections « Équivalences » et « Pas de nouvelle correspondance »).
- Un test qui vérifie que `normaliser("I don't know")` vaut toujours `"i don't know"`.
- Un test de non-régression sur les vrais scénarios : pour chaque scénario de `app/scenarios/index.js`, chaque étape non finale, le `modele` déclenche toujours une attente. Et ces trois phrases, qui ne marchaient pas avant, sont reconnues :
  - `sc-support-technique` e1, « The internet does not work » → `suite` `e2` ;
  - `sc-cafe` e6, « I do not need a receipt » → `e7` ;
  - `sc-week-end` e5, « Sorry, I cannot » → `e6`.

## Hors périmètre
- Ne modifier que `app/js/coeur/dialogue.js`, `tests/dialogue.test.js` et `docs/FORMAT-SCENARIO.md`. Rien sous `app/scenarios/` (aucun mot-clé ajouté ni retiré), rien dans `app/js/ui/`, `regles.js`, `correcteur.js` ni `validation-scenario.js`.
- Ne pas modifier `normaliser` ni la signature de `correspond`, `creer` ou `repondre`. Le décompte des mots (`stats().mots`) ne change pas.
- Pas d'autres équivalences : pas de formes sans apostrophe (`dont`, `cant`, `wont`…), pas de `'s not` / `'re not` / `'m not` ↔ `isn't` / `aren't`, pas de `ain't`, pas d'autres contractions (`i'm` ↔ `i am`, `it's` ↔ `it is`…). Voir les questions pour le router.
- Ne supprimer ni modifier aucun test existant.
- Ne pas modifier `tickets/BOARD.md`.

## Questions pour le router
1. **Formes sans apostrophe** (« dont », « doesnt », « isnt ») : fréquentes au clavier sur téléphone. Les ajouter (sauf `cant` et `wont`, qui sont aussi des mots anglais) serait un petit ticket à part.
2. **« it's not » / « they're not »** : ce ticket ne les rend pas équivalents à « it isn't » / « they aren't ». Il faudrait aussi traiter `'s` (qui peut vouloir dire « is » ou « has »). À décider plus tard si un cas réel le demande.
