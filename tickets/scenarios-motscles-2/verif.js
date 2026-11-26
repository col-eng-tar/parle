// Joue tous les cas des tableaux des eval.md de scenarios-motscles et scenarios-motscles-2.
// Usage (depuis la racine du projet) : node tickets/scenarios-motscles-2/verif.js
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..', '..');
const D = require(path.join(racine, 'app/js/coeur/dialogue.js'));

function joue(id, etape, phrase) {
  const at = require(path.join(racine, 'app/scenarios', id + '.js')).script.etapes[etape].attentes;
  const i = D.correspond(at, phrase);
  return i < 0 ? 'sinon' : at[i].suite;
}

let n = 0, ko = 0;
for (const t of ['scenarios-motscles', 'scenarios-motscles-2']) {
  const lignes = fs.readFileSync(path.join(racine, 'tickets', t, 'eval.md'), 'utf8').split(/\r?\n/);
  for (const l of lignes) {
    if (!/^\|/.test(l)) continue;
    const c = l.split('|').slice(1, -1).map(x => x.trim());
    if (c.length !== 4 || !/^sc-/.test(c[0])) continue;
    n++;
    const obtenu = joue(c[0], c[1], c[2]);
    if (obtenu !== c[3]) { ko++; console.log('KO', t, c.join(' | '), '-> obtenu', obtenu); }
  }
}

// Indices (sc-cafe e4a/e4b : les deux attentes vont en e5)
const cafe = require(path.join(racine, 'app/scenarios/sc-cafe.js')).script.etapes;
[['e4a', "I'll have nothing, thanks", 1], ['e4a', 'I am not hungry', 1],
 ['e4b', "I'm fine, thank you", 1], ['e4a', 'A muffin, please', 0]].forEach(([e, p, att]) => {
  n++;
  const i = D.correspond(cafe[e].attentes, p);
  if (i !== att) { ko++; console.log('KO indice', e, p, '->', i, 'attendu', att); }
});

console.log(n + ' cas, ' + ko + ' KO');
process.exit(ko ? 1 : 0);
