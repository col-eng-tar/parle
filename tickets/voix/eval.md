# Critères de validation — voix

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que des ajouts
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`
- [ ] `grep -nE "\bwindow\." app/js/ui/voix.js` → 0 ligne (tout passe par le paramètre `fenetre`)
- [ ] `tests/voix.test.js` contient un test pour chaque point de la section 4 du rd.md (4 cas `disponible`, résultat nettoyé, 4 erreurs, `lang` = `en-US`, choix de la voix + `cancel` avant `speak`, `dire` sans synthèse)
- [ ] `app/js/ui/voix.js` et `app/js/ui/saisie.js` sont chargés par `app/index.html` et listés dans `COQUILLE` de `app/sw.js` (le test de `tests/socle.test.js` le confirme toujours)
- [ ] `http://localhost:8080/?clavier=1#reglages` : pas de bouton 🎤 visible, le champ texte est ouvert, et taper « hello » + Entrée affiche « J'ai compris : hello » (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] Changer la vitesse à 1.1 puis recharger la page : le curseur affiche 1.1 (même vérification)
- [ ] Sur Chrome avec micro, dire « good morning » affiche « J'ai compris : good morning » : à vérifier par l'utilisateur
