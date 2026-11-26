# Critères de validation — scenarios-motscles-2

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
- [ ] Les fichiers modifiés restent dans les dossiers de la zone contenu : `git diff --name-only main...HEAD` ne contient que des fichiers parmi `app/scenarios/sc-cafe.js`, `app/scenarios/sc-se-presenter.js`, `app/scenarios/sc-entretien-stage.js`, `app/scenarios/sc-week-end.js` et `tickets/scenarios-motscles-2/`. Donc rien dans `app/js/`, ni `app/scenarios/index.js`, ni `app/scenarios/sc-support-technique.js`
- [ ] Pour chacun des 5 ids de `app/scenarios/index.js` : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`, code 0
- [ ] Le `modele` de chaque étape non finale des 5 scénarios donne un résultat différent de `sinon` avec `joue` (script du tester)
- [ ] Aucun mot-clé ne fait une seule lettre après `D.normaliser`, et chaque attente a au moins 3 mots-clés (script du tester)
- [ ] `sc-week-end` : au moins une attente contient au moins 3 verbes parmi `went`, `visited`, `watched`, `played`, `stayed`, `saw`, `had`, `met`
- [ ] Seuls les `motsCles` changent. Un script du tester compare chaque scénario de `main` (obtenu par `git show main:app/scenarios/<id>.js` dans un fichier temporaire) avec celui de la branche : les noms d'étapes, `script.debut`, le nombre d'attentes par étape, et les champs `suite`, `reaction`, `tuteur`, `aide`, `modele`, `sinon`, `fin`, `ia` et `vocabulaire` sont identiques
- [ ] `sc-se-presenter` e2 : aucun mot-clé de l'attente 0 n'est un nombre en chiffres seul (`/^\d+$/`), et les mots-clés `i'm 15`, `i am 60` et `20 years` existent
- [ ] Les 70 cas de `tickets/scenarios-motscles/eval.md` donnent toujours le résultat attendu
- [ ] Le worker a livré son script de vérification, dans son rapport ou dans `tickets/scenarios-motscles-2/verif.js` (pas dans `tests/`). Lancé par le tester, il lit les tableaux des deux `eval.md` et affiche `N cas, 0 KO` avec N ≥ 125 (70 + 55)

## Faux négatifs : doivent être reconnus
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-se-presenter | e4 | I am a teacher | e5b |
| sc-se-presenter | e4 | I'm a nurse | e5b |
| sc-se-presenter | e4 | I teach English | e5b |
| sc-entretien-stage | e5 | I am a hard worker | e6 |
| sc-entretien-stage | e5 | I'm a hard worker | e6 |
| sc-entretien-stage | e5 | I work hard | e6 |
| sc-entretien-stage | e6 | What time does it start? | e7 |
| sc-entretien-stage | e6 | What time do I finish? | e7 |
| sc-entretien-stage | e6 | Where is the office? | e7 |
| sc-entretien-stage | e6 | How much is the salary? | e7 |
| sc-entretien-stage | e6 | Do I need a laptop? | e7 |
| sc-entretien-stage | e6 | Will there be training? | e7 |
| sc-entretien-stage | e6 | Is it possible to work from home? | e7 |
| sc-entretien-stage | e6 | Is the internship paid? | e7 |
| sc-entretien-stage | e6 | Are the hours flexible? | e7 |
| sc-entretien-stage | e6 | Why did you choose me? | e7 |
| sc-cafe | e4a | I am not hungry | e5 |
| sc-cafe | e4b | I'm not hungry | e5 |
| sc-cafe | e4a | I'm full, thanks | e5 |
| sc-cafe | e6 | No receipt | e7 |
| sc-cafe | e6 | No receipt, thanks | e7 |
| sc-cafe | e6 | I don't want a receipt | e7 |
| sc-cafe | e6 | I'd like a receipt | e7 |
| sc-week-end | e1 | I had lunch with my family | e2b |
| sc-week-end | e1 | I had dinner with friends | e2b |
| sc-week-end | e3b | The food was great | e3c |
| sc-week-end | e3b | The music was amazing | e3c |

- [ ] Les 27 cas ci-dessus donnent le résultat attendu

## Faux positifs : doivent donner `sinon`
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-se-presenter | e2 | I have 20 euros | sinon |
| sc-se-presenter | e2 | I have 25 friends | sinon |
| sc-se-presenter | e2 | 20 | sinon |
| sc-cafe | e1 | I'd like to pay | sinon |
| sc-cafe | e1 | Can I have the menu? | sinon |
| sc-cafe | e1 | I would like to sit down | sinon |
| sc-cafe | e4a | I'd like to pay | sinon |
| sc-cafe | e4a | Can I have the bill? | sinon |
| sc-cafe | e4b | I'd like to sit down | sinon |
| sc-entretien-stage | e6 | I don't know why | sinon |
| sc-week-end | e3b | It was great | sinon |

- [ ] Les 11 cas ci-dessus donnent `sinon` (le cas « 20 » seul est un choix du ticket, voir la question 1 du rd.md)

## Non-régression : bonnes réponses toujours acceptées
| scénario | étape | phrase | résultat |
|---|---|---|---|
| sc-se-presenter | e4 | I'm a student | e5a |
| sc-se-presenter | e2 | I'm 20 | e3 |
| sc-se-presenter | e2 | I am 35 | e3 |
| sc-se-presenter | e2 | I have 20 years | e3 |
| sc-se-presenter | e2 | I'm 20 years old | e3 |
| sc-se-presenter | e2 | Twenty | e3 |
| sc-cafe | e1 | I'd like a lemonade | e2 |
| sc-cafe | e1 | Can I have a coke? | e2 |
| sc-cafe | e1 | I'd like a coffee, please | e2 |
| sc-cafe | e1 | A cup of tea, please | e2 |
| sc-cafe | e4a | I'd like a donut | e5 |
| sc-cafe | e4a | Can I have a muffin? | e5 |
| sc-cafe | e4b | I'll have a cookie | e5 |
| sc-week-end | e1 | I had lunch at a restaurant | e2a |
| sc-week-end | e3b | I enjoyed it | sinon |
| sc-entretien-stage | e6 | No, I don't know what to say | sinon |
| sc-entretien-stage | e6 | Do you mean now? | sinon |

- [ ] Les 17 cas ci-dessus donnent le résultat attendu

## Bonne attente (les deux attentes mènent à la même `suite`)
En `sc-cafe` e4a/e4b, les deux attentes vont en `e5`. On vérifie donc l'**indice** renvoyé par `D.correspond(at, phrase)` (0 = « Good idea, they're fresh today. », 1 = « No problem. ») :
- [ ] `sc-cafe` e4a, « I'll have nothing, thanks » → `1`
- [ ] `sc-cafe` e4a, « I am not hungry » → `1`
- [ ] `sc-cafe` e4b, « I'm fine, thank you » → `1`
- [ ] `sc-cafe` e4a, « A muffin, please » → `0`

## À l'œil
- [ ] `http://localhost:8080/?clavier=1` (avec `node outils/serveur.js`) : dans « Commander au café », taper « I'd like to pay » à la première étape fait répondre le `sinon` sans avancer, puis « I'd like a coffee » fait avancer (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
