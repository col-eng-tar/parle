# Ticket dialogue-hors-ligne — Format des scénarios, validateur et conversation hors-ligne

**Zone : moteur** · **Mode : solo** · **Dépend de : voix**

## Objectif
L'accueil liste les scénarios. Quand on en choisit un, on tient une conversation orale avec le tuteur, à partir d'un dialogue écrit à l'avance (sans IA ni réseau). Ce ticket crée le **format** d'un scénario, son **validateur**, le **moteur de dialogue** et l'écran de conversation, avec **un seul** scénario de démonstration (le fichier de test). Les vrais scénarios viendront dans le ticket `scenarios-de-base`.

## Avant de commencer
- Lire `CLAUDE.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. Format d'un scénario (données uniquement, aucune fonction)
Fichier `app/scenarios/sc-<nom>.js` :
```js
(function (r) {
  var S = {
    id: "sc-nom",                       // = nom du fichier, unique
    titre: "Se présenter",              // en français
    description: "Dis qui tu es et ce que tu fais.",
    niveau: "debutant",                 // "debutant" | "intermediaire" | "avance"
    icone: "👋",
    ia: {                                // utilisé plus tard par le mode IA (ticket mode-ia), obligatoire dès maintenant
      role: "You are a friendly neighbour meeting the learner for the first time.",
      objectif: "Get the learner to say their name, age, city and job or studies.",
      premiereReplique: "Hi there! I don't think we've met. What's your name?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hi there! What's your name?",          // anglais, lu à voix haute
          aide: "Donne ton prénom : « My name is … »",     // français, affiché sur demande
          modele: "My name is Colin.",                     // une bonne réponse possible
          attentes: [
            { motsCles: ["my name is", "i'm", "i am", "call me"], reaction: "Nice to meet you!", suite: "e2" }
          ],
          sinon: "Sorry, I didn't catch your name. Try: My name is ..."
        },
        e2: { tuteur: "Great talking to you. Bye!", fin: true }
      }
    },
    vocabulaire: [ { en: "nice to meet you", fr: "enchanté" } ]   // facultatif
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
```
`app/scenarios/index.js` : la liste ordonnée des ids. Elle s'expose en `ParleScenarios_index = [...]` dans le navigateur et en `module.exports` sous Node. Ce ticket la laisse **vide** (`[]`).

### 2. Validateur : `app/js/coeur/validation-scenario.js` → `Parle.ValidationScenario.valider(scenario, autresIds)`
Il renvoie `{ ok, erreurs: [string] }`. Chaque message cite l'id du scénario et l'étape concernée. Il vérifie :
- les champs obligatoires (`id`, `titre`, `description`, `niveau`, `icone`, `ia.role`, `ia.objectif`, `ia.premiereReplique`, `script.debut`, `script.etapes`) ;
- `niveau` fait partie des 3 valeurs, et `id` correspond à `^sc-[a-z0-9-]+$` et n'est pas dans `autresIds` ;
- `script.debut` existe ; chaque `suite` désigne une étape existante ; au moins une étape a `fin: true` et peut être atteinte depuis `debut` ; aucune étape n'est inatteignable ;
- chaque étape qui n'est pas une fin a `tuteur`, `aide`, `modele`, au moins une `attente` avec au moins un mot-clé non vide, et `sinon` ;
- une étape de fin a `tuteur` et pas d'`attentes` ;
- le `modele` d'une étape déclenche bien une de ses attentes (avec la même fonction de correspondance que le moteur) ;
- aucune valeur de type `function` nulle part (parcours récursif).
CLI : `node tests/valider-scenario.js app/scenarios/sc-x.js` affiche `OK` (code 0), ou les erreurs (code 1).

### 3. Moteur : `app/js/coeur/dialogue.js` → `Parle.Dialogue.creer(scenario)`
- `normaliser(texte)` (exporté) : minuscules, apostrophes typographiques remplacées par `'`, ponctuation retirée sauf `'`, espaces réduits.
- Correspondance : une attente est déclenchée si **un** de ses `motsCles` normalisés apparaît dans la réponse normalisée, en mots entiers (`"i am"` correspond à « I am Colin », mais pas à « Miami »). Les attentes sont testées dans l'ordre et la première gagne.
- `demarrer()` → `{ tuteur, aide, etape }`.
- `repondre(texte)` → `{ reaction, tuteur, aide, etape, fini, reussi }` :
  - si une attente correspond : `reaction` = sa réaction, puis on passe à `suite` (`reussi: true`) ;
  - sinon : `reaction` = `sinon`, on reste sur l'étape (`reussi: false`). Au **3ᵉ échec de suite** sur la même étape, on passe à la `suite` de la première attente, avec `reaction` = « Let's move on. » + ` A good answer was: "<modele>"` ;
  - `fini` vaut `true` quand l'étape atteinte a `fin: true`. `repondre` après la fin lève une erreur.
- `historique()` → `[{ qui: "tuteur"|"eleve", texte, etape }]`, dans l'ordre.
- `stats()` → `{ repliques, mots, reussites, echecs }` (`mots` = nombre de mots dits par l'élève).

### 4. Chargement : `app/js/ui/chargeur-scenarios.js`
Il lit `scenarios/index.js`, puis injecte un `<script>` par id (`scenarios/<id>.js`), dans l'ordre. Chaque scénario est validé. Un scénario invalide est **écarté** avec `console.error` (message du validateur), et l'app continue. Il renvoie une Promise de la liste des scénarios valides.
Avec `?debug=1&fixture=1` (seulement en debug), il charge aussi `__fixtures/sc-test.js`. Si ce fichier est absent (404), il le saute sans erreur.
Pour cela, `outils/serveur.js` sert `/__fixtures/<fichier>` depuis `tests/fixtures/`, **seulement** s'il est lancé avec `FIXTURES=1` (sinon, 404). Ajouter un test serveur pour les deux cas. GitHub Pages ne publie que `app/`, donc le fichier de test n'est jamais en ligne.

### 5. Écrans
- **Accueil** : une carte par scénario (icône, titre, description, badge de niveau). Un appui ouvre `#conversation?sc=<id>`, ou passe l'id par `Parle.App`. Si la liste est vide : « Aucun scénario pour l'instant. »
- **Conversation** : un fil de bulles (tuteur à gauche, élève à droite), le composant `Saisie` (ticket voix) en bas, un bouton « 💡 Aide » qui affiche `aide` puis `modele`, et un bouton « 🔊 » sur chaque bulle du tuteur pour la réentendre. Chaque réplique du tuteur (`reaction` + `tuteur`) est lue avec `Voix.dire`. Pendant que le tuteur parle, le micro est désactivé. À la fin : un bouton « Voir mon bilan » ouvre `#bilan`, qui affiche seulement `stats()` (le vrai bilan viendra dans le ticket `bilan-progression`).

### 6. `docs/FORMAT-SCENARIO.md`
Ce document décrit chaque champ (type, obligatoire ou non, rôle) et la règle de correspondance des mots-clés, avec des conseils : mettre des variantes (« i'm », « i am »), éviter les mots-clés d'une seule lettre, prévoir 6 à 10 étapes. Il reprend l'exemple complet du point 1, que le validateur doit accepter, et la commande de validation.

### 7. Fichier de test : `tests/fixtures/sc-test.js`
4 étapes, dont une avec 2 attentes qui mènent à 2 étapes différentes (embranchement). Il n'est **jamais** listé dans `app/scenarios/index.js`.

### 8. Tests : `tests/dialogue.test.js` et `tests/scenarios.test.js`
- `dialogue.test.js` : `normaliser` (apostrophe typographique, ponctuation), mots entiers (« Miami » ne déclenche pas « i am »), embranchement, 3 échecs → passage forcé avec le modèle, `fini`, erreur après la fin, `stats().mots`.
- Validateur : il accepte `sc-test.js` et l'exemple de la doc (extrait du bloc de code du `.md`) ; il refuse, avec un message qui contient l'id : une `suite` inconnue, une étape inatteignable, l'absence de `fin`, un `modele` qui ne déclenche aucune attente, un niveau inconnu, un id en double et une fonction dans les données.
- `scenarios.test.js` : **chaque** id de `app/scenarios/index.js` a son fichier, et ce fichier passe le validateur (les ids doivent être uniques entre eux). Ce test protège tous les futurs tickets contenu.

## Hors périmètre
- Aucun vrai scénario dans `app/scenarios/` (seulement `index.js` vide) : c'est le ticket `scenarios-de-base`.
- Aucune correction de grammaire (ticket `correcteur`), aucun exercice de prononciation (ticket `repetition`), aucune sauvegarde d'historique (ticket `bilan-progression`) et aucune IA (ticket `mode-ia`).
