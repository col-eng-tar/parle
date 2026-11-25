# Critères de validation — repetition

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que l'ajout de `tests/prononciation.test.js`
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`
- [ ] `git diff main...HEAD -- app/js/coeur/regles.js app/js/coeur/correcteur.js app/js/coeur/dialogue.js` est vide
- [ ] `tests/prononciation.test.js` couvre les 8 cas de la section 3 du rd.md, et chacun passe
- [ ] `node -e "const P=require('./app/js/coeur/prononciation.js'); const r=P.comparer('My name is Colin','my name colin'); console.log(r.score, JSON.stringify(r.manquants))"` affiche `75 ["is"]` (si le module a besoin de `dialogue.js`, il le charge lui-même sous Node)
- [ ] `grep -c "pas sur une analyse de l'accent" -r app/js/ui/` ≥ 1
- [ ] En mode `?clavier=1`, aucun bouton « 🔁 Répéter » n'est visible dans une conversation (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] Avec le micro, répéter une phrase en sautant un mot fait apparaître ce mot en rouge et un score inférieur à 100 % : à vérifier par l'utilisateur
