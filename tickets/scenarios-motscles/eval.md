# Critères de validation — scenarios-motscles

Pour jouer un cas, on appelle le moteur réel sans le modifier :
```js
const D = require('./app/js/coeur/dialogue.js');
function joue(id, etape, phrase) {
  const at = require('./app/scenarios/' + id + '.js').script.etapes[etape].attentes;
  const i = D.correspond(at, phrase);
  return i < 0 ? 'sinon' : at[i].suite;
}
```
« Résultat » = la `suite` de l'attente déclenchée, ou `sinon` si aucune attente ne correspond.

## Généraux
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` est vide
- [ ] Les fichiers modifiés restent dans les dossiers de la zone contenu : `git diff --name-only main...HEAD` ne contient que des fichiers parmi `app/scenarios/sc-cafe.js`, `sc-se-presenter.js`, `sc-support-technique.js`, `sc-entretien-stage.js`, `sc-week-end.js` et `tickets/scenarios-motscles/`. Donc rien dans `app/js/`, ni dans `app/scenarios/index.js`
- [ ] `git diff main...HEAD -- app/js/coeur/dialogue.js` est vide
- [ ] Pour chacun des 5 ids : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`, code 0
- [ ] Le `modele` de chaque étape non finale des 5 scénarios donne un résultat différent de `sinon` avec `joue` (script du tester)
- [ ] Aucun mot-clé ne fait une seule lettre après `D.normaliser`, et chaque attente a au moins 3 mots-clés (script du tester)
- [ ] `sc-week-end` : au moins une attente contient au moins 3 verbes parmi `went`, `visited`, `watched`, `played`, `stayed`, `saw`, `had`, `met`
- [ ] Structure inchangée. Un script du tester compare chaque scénario de `main` (obtenu par `git show main:app/scenarios/<id>.js` dans un fichier temporaire) avec celui de la branche. Les points suivants doivent être identiques :
  - les noms d'étapes, `script.debut` et le nombre d'attentes par étape ;
  - les `suite`, `tuteur`, `aide`, `modele`, `reaction`, `fin`, `ia` et `vocabulaire`.

  Les `sinon` sont identiques, sauf ceux de `sc-cafe` e4a, e4b et e6, `sc-support-technique` e7 et `sc-week-end` e5.
- [ ] Le worker a livré son script de vérification, dans son rapport ou dans `tickets/scenarios-motscles/verif.js` (pas dans `tests/`). Lancé par le tester, il affiche `N cas, 0 KO` avec N ≥ 70 (les 70 cas des tableaux ci-dessous)

## Faux positifs : doivent donner `sinon`
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-cafe | e4a | Please | sinon |
| sc-cafe | e4a | Yes | sinon |
| sc-cafe | e4a | Can you repeat, please? | sinon |
| sc-cafe | e4b | Please | sinon |
| sc-cafe | e4b | Yes | sinon |
| sc-cafe | e6 | Yes | sinon |
| sc-cafe | e6 | No | sinon |
| sc-cafe | e6 | Please | sinon |
| sc-cafe | e6 | Thanks | sinon |
| sc-se-presenter | e1 | I'm tired | sinon |
| sc-se-presenter | e1 | I am fine, thanks | sinon |
| sc-se-presenter | e2 | I'm tired | sinon |
| sc-se-presenter | e3 | I'm calling from work | sinon |
| sc-se-presenter | e4 | I'm looking for a job | sinon |
| sc-se-presenter | e4 | I don't have a job | sinon |
| sc-support-technique | e1 | I have a question about my internet bill | sinon |
| sc-support-technique | e5a | It's a nice day | sinon |
| sc-support-technique | e5b | It is what it is | sinon |
| sc-support-technique | e7 | Yes, I have another problem | sinon |
| sc-support-technique | e7 | Thank you | sinon |
| sc-entretien-stage | e1 | I'm nervous | sinon |
| sc-entretien-stage | e1 | I am ready | sinon |
| sc-entretien-stage | e5 | I'm not sure | sinon |
| sc-entretien-stage | e5 | I'm not good at this | sinon |
| sc-entretien-stage | e6 | No, I don't know what to say | sinon |
| sc-entretien-stage | e6 | I don't know how | sinon |
| sc-entretien-stage | e6 | Do you mean now? | sinon |
| sc-week-end | e3b | I liked it | sinon |
| sc-week-end | e3b | When I was there it rained | sinon |
| sc-week-end | e3b | I enjoyed it | sinon |
| sc-week-end | e5 | No sorry, I don't understand | sinon |
| sc-week-end | e5 | Maybe | sinon |

- [ ] Les 32 cas du tableau ci-dessus donnent `sinon`

## Mauvaise branche : doit aller dans la bonne
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-week-end | e1 | I had a nap at home | e2b |
| sc-week-end | e1 | I had a party with friends | e2a |

- [ ] Les 2 cas ci-dessus donnent le résultat attendu

## Faux négatifs : doivent être reconnus
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-cafe | e1 | A flat white | e2 |
| sc-cafe | e3 | Inside, please | e4a |
| sc-week-end | e1 | I hung out with friends | e2a |
| sc-week-end | e1 | I spent time with family | e2b |
| sc-week-end | e3 | I had a good time | e3b |
| sc-support-technique | e6 | Thursday works | e7 |

- [ ] Les 6 cas ci-dessus donnent le résultat attendu

## Non-régression : bonnes réponses toujours acceptées
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-cafe | e3 | To go, please | e4b |
| sc-cafe | e4a | Yes, please | e5 |
| sc-cafe | e4a | A muffin, please | e5 |
| sc-cafe | e4a | No | e5 |
| sc-cafe | e4b | No, thank you | e5 |
| sc-cafe | e6 | Yes, please | e7 |
| sc-cafe | e6 | No, thank you | e7 |
| sc-cafe | e6 | Sure | e7 |
| sc-se-presenter | e1 | My name is Colin | e2 |
| sc-se-presenter | e2 | I'm 20 | e3 |
| sc-se-presenter | e2 | I'm twenty-two | e3 |
| sc-se-presenter | e3 | I come from Lille | e4 |
| sc-se-presenter | e4 | I work in IT | e5b |
| sc-se-presenter | e4 | I have a job | e5b |
| sc-se-presenter | e4 | I'm a student | e5a |
| sc-support-technique | e1 | My internet is down | e2 |
| sc-support-technique | e1 | I have no connection | e2 |
| sc-support-technique | e1 | I have a problem with my connection | e2 |
| sc-support-technique | e5a | It's four two seven nine | e6 |
| sc-support-technique | e5b | My customer number is 4279 | e6 |
| sc-support-technique | e6 | Thursday doesn't work for me | e6b |
| sc-support-technique | e7 | Nothing else, bye | e8 |
| sc-entretien-stage | e1 | Nice to meet you, I'm Colin | e2 |
| sc-entretien-stage | e5 | I'm very motivated | e6 |
| sc-entretien-stage | e6 | How many people work in the team? | e7 |
| sc-entretien-stage | e6 | Is there a canteen? | e7 |
| sc-week-end | e3b | My favourite part was the concert | e3c |
| sc-week-end | e5 | Maybe next week | e6 |
| sc-week-end | e5 | Sorry, I'm busy | e6 |
| sc-week-end | e5 | No, thanks | e6 |

- [ ] Les 30 cas ci-dessus donnent le résultat attendu

## À l'œil
- [ ] `http://localhost:8080/?clavier=1` : dans `sc-cafe`, taper « Please » à l'étape « something to eat » fait répondre le nouveau `sinon` sans avancer, puis « A muffin, please » fait avancer (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] Le naturel des nouveaux `sinon` : à vérifier par l'utilisateur
