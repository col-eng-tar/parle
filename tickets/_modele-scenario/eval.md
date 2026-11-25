# Critères de validation — sc-NOM

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` est vide
- [ ] Les fichiers modifiés restent dans les dossiers de la zone contenu : `git diff --name-only main...HEAD` ne contient que des fichiers de `app/scenarios/` et `tickets/`
- [ ] `node tests/valider-scenario.js app/scenarios/sc-NOM.js` → `OK`, code 0
- [ ] `sc-NOM` est le dernier élément de `require('./app/scenarios/index.js')`, et les ids précédents n'ont pas changé d'ordre
- [ ] Un script du tester confirme : le niveau demandé, 6 à 10 étapes hors fin, au moins un embranchement, des répliques `tuteur` de la bonne longueur avec un `?`, et 5 à 8 entrées de `vocabulaire`
- [ ] Le naturel de l'anglais : à vérifier par l'utilisateur
