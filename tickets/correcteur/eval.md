# Critères de validation — correcteur

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que l'ajout de `tests/correcteur.test.js`
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`
- [ ] `git diff main...HEAD -- app/js/coeur/dialogue.js` est vide, ou ne change pas le comportement : tous les tests de `tests/dialogue.test.js` passent sans modification
- [ ] `node -e "const R=require('./app/js/coeur/regles.js'); console.log(R.length)"` affiche un nombre ≥ 20, et les 20 ids du tableau du rd.md sont présents (vérifié par un script du tester)
- [ ] Le test « pour chaque règle, faux → corrigé, juste → rien » existe et passe
- [ ] Les 7 phrases correctes du rd.md donnent 0 correction (test automatique)
- [ ] `corrigerPhrase("I have 20 years and I am agree")` donne `phraseCorrigee === "I am 20 and I agree"` et les règles `["age-have","agree"]` dans cet ordre
- [ ] `corrigerPhrase("Explain me this").phraseCorrigee === "Explain to me this"`
- [ ] Avec `FIXTURES=1 node outils/serveur.js`, ouvrir `http://localhost:8080/?clavier=1&debug=1&fixture=1`, lancer le scénario de test et taper « I have 20 years » : une carte orange avec « I am 20 » s'affiche sous la bulle. Une réponse sans faute n'affiche aucune carte (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
