# Critères de validation — mode-ia

## A. Rien n'est cassé
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et `git diff main...HEAD -- tests/` ne montre que l'ajout de `tests/ia.test.js`
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`
- [ ] `git diff main...HEAD -- app/js/coeur/dialogue.js app/js/coeur/regles.js app/js/coeur/prononciation.js app/js/coeur/progression.js` est vide
- [ ] Sans clé enregistrée, une conversation au clavier sur le scénario de test se déroule exactement comme avant : mêmes répliques du tuteur pour les mêmes réponses (le tester compare avec la branche `main`, avec les mêmes entrées)

## B. Sécurité de la clé
- [ ] Le test « aucune clé API Anthropic dans le dépôt » de `tests/projet.test.js` passe toujours
- [ ] `grep -rnE "console\.(log|info|debug).*(cle|x-api-key|apiKey)" app/js/` → 0 ligne
- [ ] `grep -rn "localStorage" app/js/ui/ app/js/coeur/ia.js` : aucun accès direct à la clé en dehors de `Stockage` (chaque ligne trouvée est justifiée par le tester)
- [ ] La clé n'est envoyée qu'à `https://api.anthropic.com/v1/messages` : `grep -rn "https://" app/js/` ne montre aucune autre URL d'API

## C. Tests automatiques (tests/ia.test.js)
- [ ] Les en-têtes sont exactement `content-type`, `x-api-key`, `anthropic-version: 2023-06-01` et `anthropic-dangerous-direct-browser-access: true`
- [ ] Le premier message est toujours `user`, et l'historique est limité à 20 messages
- [ ] `system` contient `ia.role`, `ia.objectif` et le niveau
- [ ] `lireReponse` gère un JSON propre, un JSON entouré de texte, un texte non-JSON et une correction incomplète
- [ ] `appeler` renvoie `cle-refusee` (401), `trop-de-demandes` (429), `credit` (400 avec « credit ») et `reseau` (503, erreur réseau, délai dépassé)

## D. Dans le navigateur (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
- [ ] Réglages : enregistrer la clé `cle-de-test` → le champ est masqué. « Supprimer la clé » → `localStorage.getItem('parle.cleApi')` vaut `null`
- [ ] Avec `cle-de-test` enregistrée, une conversation affiche le badge « IA ». La première réponse provoque un 401, et le message « Clé API refusée… » s'affiche. La conversation continue avec le badge « Hors-ligne » et la première réplique du script
- [ ] Avec une vraie clé (que Colin entre lui-même sur son téléphone), une conversation libre fonctionne et les corrections s'affichent en français : à vérifier par l'utilisateur
