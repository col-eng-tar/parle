# Critères de validation — correcteur-v3

Les commandes se lancent à la racine du worktree. Abréviations utilisées plus bas :
- `P(x)` = `node -e "const C=require('./app/js/coeur/correcteur.js'); console.log(C.corrigerPhrase(process.argv[1]).phraseCorrigee)" "x"`
- `N(x)` = `node -e "const C=require('./app/js/coeur/correcteur.js'); console.log(C.corrigerPhrase(process.argv[1]).corrections.length)" "x"`

## Généraux
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et dans `git diff main...HEAD -- tests/` aucune ligne existante n'est retirée ni modifiée (uniquement des ajouts dans `tests/correcteur.test.js`)
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient que des fichiers parmi `app/js/coeur/regles.js`, `app/sw.js`, `tests/correcteur.test.js` et `tickets/correcteur-v3/`. Donc rien sous `app/scenarios/`
- [ ] `git diff main...HEAD -- tests/socle.test.js tests/sw.test.js app/js/coeur/dialogue.js app/js/coeur/correcteur.js` est vide
- [ ] Dans `git diff -U0 main...HEAD -- app/js/coeur/regles.js`, les seules lignes modifiées sont la règle `make-photo` (son `motif`) et des lignes de commentaire (`//`) juste au-dessus. `node -e "const R=require('./app/js/coeur/regles.js');console.log(R.length, R.every(r=>typeof r.motif==='string'))"` affiche le même nombre de règles que sur `main`, puis `true`

## make-photo : plus corrigé (sortie = entrée, `N(x)` → `0`)
- [ ] `P('We made a photo album')` → `We made a photo album`
- [ ] `P('I want to make a photo book')` → `I want to make a photo book`
- [ ] `P("Let's make a photo collage")` → `Let's make a photo collage`
- [ ] `P('She makes photo collages')` → `She makes photo collages`
- [ ] `P('I made a photo-book')` → `I made a photo-book`
- [ ] `P('We are making a photo frame for grandma')` → `We are making a photo frame for grandma`
- [ ] `P('Make a photo album')` → `Make a photo album`

## make-photo : toujours corrigé
- [ ] `P('I want to make a photo')` → `I want to take a photo`
- [ ] `P('She made some photos')` → `She took some photos`
- [ ] `P("Let's make a selfie")` → `Let's take a selfie`
- [ ] `P('I made a picture with my phone')` → `I took a picture with my phone`
- [ ] `P('We made a photo album and I made a photo')` → `We made a photo album and I took a photo`, et `N(...)` → `1`
- [ ] `P('I made a photo, album later')` → `I took a photo, album later`
- [ ] `P('I want to make a drawing')` et `P('I make a picture of my cat')` → inchangés (`N` → `0`)

## Tests ajoutés
- [ ] `tests/correcteur.test.js` contient un nouveau test sur les noms composés avec « photo » (les 7 phrases non corrigées et les 2 dernières phrases corrigées ci-dessus) et il passe
- [ ] Le test « pour chaque règle, faux → corrigé, juste → rien » passe toujours (les `exemples` de `make-photo` n'ont pas changé : `git diff main...HEAD -- app/js/coeur/regles.js | grep exemples` → 0 ligne)

## sw.js : commentaire seulement
- [ ] Toutes les lignes ajoutées ou retirées par `git diff -U0 main...HEAD -- app/sw.js` (hors en-têtes `+++`/`---`/`@@`) commencent par `+//` ou `-//`
- [ ] `grep -c "max-age=600" app/sw.js` → au moins 1, et `grep -c "10 min" app/sw.js` → au moins 1
- [ ] `grep -n "toujours les derniers fichiers" app/sw.js` → 0 ligne
- [ ] `grep -n 'NOM_CACHE = "parle-v1"' app/sw.js` → 1 ligne, et `grep -n "fetch(req)" app/sw.js` → toujours présent, sans option `cache`

## Dans le navigateur
- [ ] Avec `FIXTURES=1 node outils/serveur.js`, ouvrir `http://localhost:8080/?clavier=1&debug=1&fixture=1`, lancer le scénario de test et taper « We made a photo album » : aucune carte de correction. Taper « I want to make a photo » : une carte « I want to take a photo » (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
