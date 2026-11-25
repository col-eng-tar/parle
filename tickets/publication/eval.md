# Critères de validation — publication

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que l'ajout de `tests/publication.test.js`
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient que `.github/workflows/publier.yml`, `docs/INSTALLER-SUR-TELEPHONE.md`, `CLAUDE.md`, `tests/publication.test.js` et des fichiers de `tickets/` (rien dans `app/`)
- [ ] `tests/publication.test.js` existe et vérifie `node tests/run.js`, `needs: tests`, `path: app` et la branche `main` dans le workflow
- [ ] Si `python3 -c "import yaml"` fonctionne : `python3 -c "import yaml,sys; d=yaml.safe_load(open('.github/workflows/publier.yml')); assert 'tests' in d['jobs'] and d['jobs']['publier']['needs']=='tests'"` → code 0. Sinon, le tester relit le fichier et cite les lignes concernées
- [ ] `grep -n "actions/upload-pages-artifact" .github/workflows/publier.yml` → 1 ligne, et la ligne `path:` qui suit vaut `app`
- [ ] `docs/INSTALLER-SUR-TELEPHONE.md` contient au moins 8 étapes numérotées, la commande `git push -u origin main` et l'adresse modèle `https://<pseudo>.github.io/parle/`
- [ ] `CLAUDE.md` renvoie vers `docs/INSTALLER-SUR-TELEPHONE.md` et fait toujours moins de 100 lignes (`wc -l`)
- [ ] La publication réelle (coche verte sur GitHub et app ouverte sur le téléphone) est marquée « à vérifier par l'utilisateur »
