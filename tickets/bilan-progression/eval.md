# Critères de validation — bilan-progression

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que l'ajout de `tests/progression.test.js` (plus, au besoin, des **ajouts** de lignes dans `tests/socle.test.js` pour un nouvel écran)
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`
- [ ] `git diff main...HEAD -- app/js/coeur/dialogue.js app/js/coeur/correcteur.js app/js/coeur/regles.js app/js/coeur/prononciation.js` est vide
- [ ] `tests/progression.test.js` couvre : relecture et tri, limite de 200, les 5 cas de `serie()` de la section 5, le passage de minuit, `erreursFrequentes` (tri, 30 jours, regroupement sans `regle`), `totaux` et `effacerTout`
- [ ] `grep -nE "\b(alert|confirm)\(" -r app/js/` → 0 ligne
- [ ] `grep -n "new Date()" app/js/coeur/progression.js` → au plus 1 ligne, celle de l'horloge par défaut
- [ ] Au clavier (`FIXTURES=1 node outils/serveur.js`, puis `?clavier=1&debug=1&fixture=1`), finir le scénario de test avec une faute (« I have 20 years ») → le bilan affiche la correction, puis l'accueil affiche « 🔥 1 jour d'affilée » et une ligne qui commence par « 1 séance · ». Recharger la page sur `#bilan` ne crée pas de 2ᵉ séance : `JSON.parse(localStorage.getItem('parle.seances')).length === 1` (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] « Effacer ma progression » puis confirmer → `localStorage.getItem('parle.seances')` vaut `null` ou `"[]"` (même vérification)
