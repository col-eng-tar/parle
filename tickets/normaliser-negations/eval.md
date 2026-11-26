# Critères de validation — normaliser-negations

Les commandes se lancent à la racine du worktree. Pour les tableaux, le tester utilise :
```js
const D = require('./app/js/coeur/dialogue.js');
function C(motsCles, phrase) { return D.correspond([{ motsCles: motsCles, reaction: 'ok', suite: 'x' }], phrase); }
function joue(id, etape, phrase) {
  const at = require('./app/scenarios/' + id + '.js').script.etapes[etape].attentes;
  const i = D.correspond(at, phrase);
  return i < 0 ? 'sinon' : at[i].suite;
}
```

## Généraux
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et dans `git diff main...HEAD -- tests/` aucune ligne existante n'est retirée ni modifiée (uniquement des ajouts dans `tests/dialogue.test.js`)
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient que `app/js/coeur/dialogue.js`, `tests/dialogue.test.js`, `docs/FORMAT-SCENARIO.md` et éventuellement `tickets/normaliser-negations/`. Donc rien sous `app/scenarios/`
- [ ] `normaliser` est inchangé : `node -e "const D=require('./app/js/coeur/dialogue.js');console.log(JSON.stringify([D.normaliser(\"I don't know\"),D.normaliser('I CANNOT, sorry!'),D.normaliser('It doesn’t work')]))"` → `["i don't know","i cannot sorry","it doesn't work"]`
- [ ] `Dialogue.normaliserNegations` est exportée : `node -e "const D=require('./app/js/coeur/dialogue.js');console.log(JSON.stringify(['the internet doesn\'t work','i can not connect','i can\'t','i don\'t know','it won\'t start','they aren\'t here','',\"i haven't\"].map(D.normaliserNegations)))"` → `["the internet does not work","i cannot connect","i cannot","i do not know","it will not start","they are not here","","i have not"]`
- [ ] `docs/FORMAT-SCENARIO.md`, section « Règle de correspondance des mots-clés », mentionne l'équivalence des négations (`grep -n "does not" docs/FORMAT-SCENARIO.md` → au moins une ligne dans cette section)
- [ ] Pour chacun des 5 ids de `app/scenarios/index.js` : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`, code 0. Et `node tests/valider-scenario.js tests/fixtures/sc-test.js` → `OK`

## Équivalences : `C(motsCles, phrase)` doit renvoyer `0`
| motsCles | phrase |
|---|---|
| `["doesn't work"]` | The internet does not work |
| `["does not work"]` | It doesn't work |
| `["doesn't work"]` | It doesn’t work (apostrophe typographique) |
| `["isn't working"]` | It is not working |
| `["is not working"]` | It isn't working |
| `["not working"]` | It isn't working |
| `["aren't open"]` | They are not open |
| `["don't need"]` | I do not need it |
| `["didn't"]` | I did not |
| `["haven't"]` | I have not |
| `["wasn't"]` | It was not good |
| `["couldn't"]` | I could not |
| `["won't start"]` | It will not start |
| `["can't connect"]` | I cannot connect |
| `["can't connect"]` | I can not connect |
| `["cannot connect"]` | I can't connect |
| `["can not"]` | Sorry, I can't |

- [ ] Les 17 cas ci-dessus renvoient `0`

## Pas de nouvelle correspondance : `C(motsCles, phrase)` doit renvoyer `-1`
| motsCles | phrase |
|---|---|
| `["i can"]` | I can't |
| `["i can"]` | I cannot |
| `["doesn't"]` | Does it work? |
| `["not"]` | Nothing works |
| `["isn't"]` | Is it on? |
| `["don't"]` | I do it every day |

- [ ] Les 6 cas ci-dessus renvoient `-1`

## Scénarios réels
- [ ] Les 70 cas des tableaux de `tickets/scenarios-motscles/eval.md` donnent toujours le résultat attendu avec `joue` (et, si `scenarios-motscles-2` est déjà fusionné, les 55 cas de `tickets/scenarios-motscles-2/eval.md` aussi)
- [ ] Le `modele` de chaque étape non finale des 5 scénarios donne un résultat différent de `sinon` avec `joue`
- [ ] Aucune régression sur les mots-clés eux-mêmes : pour chaque étape non finale de chaque scénario, et pour chaque entrée prise parmi le `modele` et **tous** les mots-clés de l'étape, `D.correspond(attentes, entrée)` renvoie le même indice que sur `main` (le tester charge `app/js/coeur/dialogue.js` de `main` via `git show main:app/js/coeur/dialogue.js` dans un fichier temporaire, et compare : 0 différence)
- [ ] `joue('sc-support-technique','e1','The internet does not work')` → `e2` (sur `main` : `sinon`)
- [ ] `joue('sc-cafe','e6','I do not need a receipt')` → `e7`
- [ ] `joue('sc-week-end','e5','Sorry, I cannot')` → `e6`
- [ ] `joue('sc-support-technique','e6','Thursday does not work for me')` → `e6b` et `joue('sc-se-presenter','e4','I do not have a job')` → `sinon`

## Tests ajoutés
- [ ] `tests/dialogue.test.js` contient les nouveaux tests de la section 4 du rd.md (`normaliserNegations`, `correspond` avec les deux tableaux ci-dessus, `normaliser` inchangé, non-régression sur les vrais scénarios avec les 3 phrases citées) et ils passent

## Dans le navigateur
- [ ] Avec `node outils/serveur.js`, ouvrir `http://localhost:8080/?clavier=1`, lancer « support technique » et taper « The internet does not work » à la première étape : le tuteur répond « I'm sorry to hear that. » et passe à l'étape suivante (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
