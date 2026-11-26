# Critères de validation — progression-robuste

Les commandes se lancent à la racine du worktree, dans Git Bash. Abréviation utilisée plus bas : `E '<json>'` = la commande suivante, où `<json>` est la valeur brute écrite dans `parle.seances` (horloge fixée au 5 janvier 2026, 12 h, heure locale) :
```sh
E(){ node -e "const P=require('./app/js/coeur/progression.js');const S=require('./app/js/coeur/stockage.js');const m=new Map([['parle.seances',process.argv[1]]]);const p=P.creer(S.creer({getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}),()=>new Date(2026,0,5,12));console.log(JSON.stringify([p.serie(),p.totaux(),p.seances().length,p.erreursFrequentes()]))" "$1"; }
```

## Généraux
- [ ] La commande de test passe, sans test supprimé ni affaibli : `node tests/run.js` → code 0, et dans `git diff main...HEAD -- tests/` aucune ligne existante n'est retirée ni modifiée (uniquement des ajouts dans `tests/progression.test.js`)
- [ ] Les fichiers modifiés restent dans les dossiers de la zone moteur : `git diff --name-only main...HEAD` ne contient que `app/js/coeur/progression.js`, `tests/progression.test.js` et éventuellement `tickets/progression-robuste/`. Donc rien sous `app/scenarios/` ni `app/js/ui/`
- [ ] L'API ne change pas : `node -e "const P=require('./app/js/coeur/progression.js');console.log(Object.keys(P).sort().join(','), Object.keys(P.creer({lire:(k,d)=>d,ecrire(){},effacer(){}})).sort().join(','))"` → `MAX_SEANCES,creer effacerTout,enregistrerSeance,erreursFrequentes,seances,serie,totaux`

## Entrées invalides
- [ ] `E '[null]'` → `[0,{"seances":0,"mots":0,"minutes":0},0,[]]` (aucune exception)
- [ ] `E '"abc"'` → `[0,{"seances":0,"mots":0,"minutes":0},0,[]]`
- [ ] `E '[{}]'`, `E '["abc"]'`, `E '[5]'`, `E '[{"date":"x"}]'` et `E '[{"date":12345}]'` → chacun `[0,{"seances":0,"mots":0,"minutes":0},0,[]]`
- [ ] Liste mélangée : `E '[null,"abc",5,[],{},{"date":"x"},{"date":12345},{"date":"2026-01-05T10:00:00.000Z","mots":7,"dureeSecondes":120,"corrections":[null,"x",{"regle":"r1","original":"a","corrige":"b"}]}]'` → `[1,{"seances":1,"mots":7,"minutes":2},1,[{"cle":"r1","original":"a","corrige":"b","fois":1}]]`
- [ ] `E '[{"date":"2026-01-05T10:00:00.000Z","corrections":"x"}]'` → `[1,{"seances":1,"mots":0,"minutes":0},1,[]]`
- [ ] Nettoyage à l'écriture : cette commande affiche `2 true 2`
  ```sh
  node -e "const P=require('./app/js/coeur/progression.js');const S=require('./app/js/coeur/stockage.js');const m=new Map([['parle.seances','[null,{\"date\":\"2026-01-04T10:00:00.000Z\"}]']]);const p=P.creer(S.creer({getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}),()=>new Date(2026,0,5,12));p.enregistrerSeance({mots:3});const l=JSON.parse(m.get('parle.seances'));console.log(l.length,l.every(s=>s&&typeof s.date==='string'),p.serie())"
  ```

## Tests ajoutés
- [ ] `tests/progression.test.js` contient les 5 nouveaux tests de la section 5 du rd.md (`[null]`, valeur non-tableau, liste mélangée, `corrections` non-tableau, nettoyage à l'écriture) et ils passent
- [ ] Les tests existants de `tests/progression.test.js` (enregistrement, 200 séances max, série, erreurs fréquentes, totaux, effacerTout) sont toujours présents et inchangés

## Dans le navigateur
- [ ] Avec `node outils/serveur.js`, ouvrir `http://localhost:8080`, exécuter dans la console `localStorage.setItem('parle.seances','[null]')`, recharger puis ouvrir l'écran de suivi : il s'affiche (série 0, « Aucune séance pour l'instant. ») et la console ne montre aucune `TypeError` (vérifié en navigateur si un outil le permet, sinon marqué « à vérifier par l'utilisateur »)
