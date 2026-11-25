# Critères de validation — correcteur-v2

Les commandes se lancent à la racine du worktree. Abréviation utilisée plus bas : `P(x)` = `node -e "const C=require('./app/js/coeur/correcteur.js'); console.log(C.corrigerPhrase(x).phraseCorrigee)"`.

- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0
- [ ] `git diff main...HEAD -- tests/socle.test.js` est vide (`parle-v1` toujours exigé)
- [ ] Dans `git diff main...HEAD -- tests/correcteur.test.js`, la **seule** ligne retirée (commençant par `-` hors en-tête) est l'assertion `"Explain to me this"`. Elle est remplacée par une assertion sur `"Explain this to me"` dans le même test `correcteur : majuscule du début conservée`. Le rapport du worker et le message de commit mentionnent ce remplacement et sa justification (règle 5 de CLAUDE.md, critère du ticket `correcteur` remplacé)
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient rien sous `app/scenarios/`, et seulement des fichiers parmi `app/js/coeur/regles.js`, `app/js/coeur/correcteur.js` (facultatif), `app/sw.js` (commentaire seulement), `tests/correcteur.test.js`, `tests/sw.test.js` et `tickets/correcteur-v2/`
- [ ] `git diff main...HEAD -- app/js/coeur/dialogue.js` est vide
- [ ] `git diff main...HEAD -- app/sw.js` est vide, ou ne modifie que des lignes de commentaire (`//`), et `NOM_CACHE` vaut toujours `"parle-v1"`
- [ ] `tests/sw.test.js` existe et contient les 6 vérifications de la section 6 du rd.md : en ligne (nouvelle version servie et mise en cache), hors-ligne (cache), navigation hors-ligne (`index.html`), autre origine (pas de `respondWith`), `activate`, `install`. Elles passent toutes
- [ ] `its-depend` : `P('Does it depend on the weather?')` → `Does it depend on the weather?` ; `P('Will it depend on the price?')` → inchangé ; `P('it depend on you')` → `it depends on you` ; `P('Do you think it depend on me?')` → `Do you think it depends on me?`
- [ ] `explain-me` : `P('Explain me this')` → `Explain this to me` ; `P('Can you explain me this, please?')` → `Can you explain this to me, please?` ; `P('Explain me it')` → `Explain it to me`
- [ ] `explain-me-groupe` : la règle existe juste après `explain-me` dans `require('./app/js/coeur/regles.js')`. `P('Explain me how it works')` → `Explain to me how it works` ; `P('Explain me this problem')` → `Explain to me this problem`. Un commentaire de `regles.js` documente ce choix
- [ ] `age-have` : `P('I have 20 years')` → `I am 20` ; `P('I have 20 years old')` → `I am 20` ; `P('I have 20 years and I am agree')` → `I am 20 and I agree` ; `P('I have 5 years in this company')`, `P('I have three years left')` et `P('I have 5 years of experience')` → inchangés
- [ ] `make-photo` : `P('I want to make a photo')` → `I want to take a photo` ; `P('She made some photos')` → `She took some photos` ; `P('I made a picture with my phone')` → `I took a picture with my phone` ; `P('I want to make a drawing')` et `P('I make a picture of my cat')` → inchangés (aucune double espace dans les sorties)
- [ ] Le nouveau test « phrases correctes courantes » de la section 5 existe, contient les 18 phrases du rd.md et passe (0 correction pour chacune)
- [ ] La liste des 7 phrases correctes du ticket `correcteur` est toujours présente et passe
- [ ] Le test « pour chaque règle, faux → corrigé, juste → rien » passe, y compris pour `explain-me-groupe`. `regles.js` ne contient toujours aucune fonction (test existant)
- [ ] Avec `FIXTURES=1 node outils/serveur.js`, ouvrir `http://localhost:8080/?clavier=1&debug=1&fixture=1`, lancer le scénario de test et taper « Does it depend on the weather? » : aucune carte orange. Taper « Explain me this » : une carte « Explain this to me » (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
