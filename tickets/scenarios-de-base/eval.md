# Critères de validation — scenarios-de-base

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` est vide
- [ ] Les fichiers modifiés restent dans les dossiers de la zone contenu : `git diff --name-only main...HEAD` ne contient que des fichiers de `app/scenarios/` et `tickets/`
- [ ] `node -e "console.log(JSON.stringify(require('./app/scenarios/index.js')))"` affiche exactement `["sc-se-presenter","sc-cafe","sc-support-technique","sc-entretien-stage","sc-week-end"]`
- [ ] Pour chacun des 5 ids : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`, code 0
- [ ] Un script Node lancé par le tester confirme, pour chaque scénario : le niveau prévu au tableau du rd.md ; entre 6 et 10 étapes hors fin ; au moins une étape avec 2 attentes dont les `suite` diffèrent ; entre 5 et 8 entrées de `vocabulaire`
- [ ] Le même script vérifie la longueur des répliques `tuteur` (≤ 20 mots en `debutant`, ≤ 30 sinon) et que chaque réplique qui n'est pas une fin contient un `?`
- [ ] Aucun mot-clé d'une seule lettre : vérifié par le même script
- [ ] `sc-week-end` : au moins une attente contient au moins 3 verbes parmi `went`, `visited`, `watched`, `played`, `stayed`, `saw`, `had`, `met`
- [ ] `http://localhost:8080/?clavier=1` affiche 5 cartes dans l'ordre du tableau, et taper le `modele` de chaque étape mène `sc-cafe` jusqu'au bout (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] Le naturel de l'anglais et l'intérêt des dialogues : à vérifier par l'utilisateur
