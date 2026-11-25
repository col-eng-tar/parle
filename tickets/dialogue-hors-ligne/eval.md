# Critères de validation — dialogue-hors-ligne

## A. Rien n'est cassé
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que des ajouts
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur, sauf la création d'`app/scenarios/index.js` demandée par le ticket : `git diff --name-only main...HEAD -- app/scenarios/` → uniquement `app/scenarios/index.js`, qui vaut une liste vide

## B. Format et validateur
- [ ] `node tests/valider-scenario.js tests/fixtures/sc-test.js` → affiche `OK`, code 0
- [ ] Un scénario avec une `suite: "zz"` inconnue, passé à la CLI → code 1, et le message contient `zz` et l'id du scénario (le test du point 8 le vérifie, et le tester le relance à la main avec un fichier temporaire)
- [ ] L'exemple du bloc de code de `docs/FORMAT-SCENARIO.md` est extrait par un test et passe le validateur
- [ ] Chaque champ du format (`id`, `titre`, `description`, `niveau`, `icone`, `ia.role`, `ia.objectif`, `ia.premiereReplique`, `script.debut`, `script.etapes`, `tuteur`, `aide`, `modele`, `attentes`, `motsCles`, `reaction`, `suite`, `sinon`, `fin`, `vocabulaire`) apparaît dans `docs/FORMAT-SCENARIO.md` (`grep` pour chacun)

## C. Moteur (tests automatiques dans tests/dialogue.test.js)
- [ ] « I'm from Miami » ne déclenche pas une attente `["i am"]`, mais « I am Colin » la déclenche
- [ ] `normaliser("I’m  OK!!")` vaut `"i'm ok"`
- [ ] Un embranchement à 2 attentes mène à 2 étapes différentes selon la réponse
- [ ] 3 réponses hors sujet de suite → on passe à l'étape suivante, et `reaction` contient le `modele`
- [ ] `repondre` après la fin lève une erreur ; `stats()` compte bien les répliques et les mots de l'élève
- [ ] `tests/scenarios.test.js` existe et valide chaque id de `app/scenarios/index.js`

## D. Dans le navigateur (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] `http://localhost:8080/?clavier=1` : l'accueil affiche « Aucun scénario pour l'instant. » et la console n'a pas d'erreur
- [ ] `FIXTURES=1 node outils/serveur.js` puis `http://localhost:8080/?clavier=1&debug=1&fixture=1` : le scénario de test apparaît, et on peut aller au bout de la conversation au clavier jusqu'au bouton « Voir mon bilan »
- [ ] Sans `FIXTURES=1`, `http://localhost:8080/__fixtures/sc-test.js` renvoie 404 (testé aussi dans `tests/`)
- [ ] Pendant la conversation, le bouton « 💡 Aide » affiche d'abord `aide`, puis `modele` au deuxième appui
- [ ] Une conversation à la voix sur le téléphone ou le PC : à vérifier par l'utilisateur
