# Format d'un scénario

Un scénario est un fichier de **données** `app/scenarios/sc-<nom>.js` (aucune fonction). Son id est ajouté à la liste ordonnée `app/scenarios/index.js`. L'app charge, valide et affiche chaque scénario ; un scénario invalide est écarté avec un message dans la console.

## Exemple complet

Ce bloc est extrait par un test et doit toujours passer le validateur.

```js
(function (r) {
  var S = {
    id: "sc-nom",
    titre: "Se présenter",
    description: "Dis qui tu es et ce que tu fais.",
    niveau: "debutant",
    icone: "👋",
    ia: {
      role: "You are a friendly neighbour meeting the learner for the first time.",
      objectif: "Get the learner to say their name, age, city and job or studies.",
      premiereReplique: "Hi there! I don't think we've met. What's your name?"
    },
    script: {
      debut: "e1",
      etapes: {
        e1: {
          tuteur: "Hi there! What's your name?",
          aide: "Donne ton prénom : « My name is … »",
          modele: "My name is Colin.",
          attentes: [
            { motsCles: ["my name is", "i'm", "i am", "call me"], reaction: "Nice to meet you!", suite: "e2" }
          ],
          sinon: "Sorry, I didn't catch your name. Try: My name is ..."
        },
        e2: { tuteur: "Great talking to you. Bye!", fin: true }
      }
    },
    vocabulaire: [ { en: "nice to meet you", fr: "enchanté" } ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
  else { r.ParleScenarios = r.ParleScenarios || []; r.ParleScenarios.push(S); }
})(typeof self !== "undefined" ? self : this);
```

## Champs

| Champ | Type | Obligatoire | Rôle |
|---|---|---|---|
| `id` | texte | oui | Identifiant unique, égal au nom du fichier. Forme `^sc-[a-z0-9-]+$`. |
| `titre` | texte (français) | oui | Titre affiché sur l'accueil. |
| `description` | texte (français) | oui | Une phrase affichée sous le titre. |
| `niveau` | `"debutant"`, `"intermediaire"` ou `"avance"` | oui | Badge de niveau. |
| `icone` | texte (un emoji) | oui | Icône de la carte. |
| `ia.role` | texte (anglais) | oui | Rôle du tuteur pour le mode IA (`app/js/coeur/ia.js`). |
| `ia.objectif` | texte (anglais) | oui | But de la conversation pour le mode IA. |
| `ia.premiereReplique` | texte (anglais) | oui | Première phrase du tuteur en mode IA. |
| `script.debut` | texte | oui | Nom de l'étape de départ. |
| `script.etapes` | objet `{ nom: étape }` | oui | Les étapes du dialogue. |
| `tuteur` | texte (anglais) | oui, sur chaque étape | Ce que dit le tuteur, lu à voix haute. |
| `aide` | texte (français) | oui, sauf étape de fin | Indice affiché au premier appui sur « Aide ». |
| `modele` | texte (anglais) | oui, sauf étape de fin | Une bonne réponse possible, affichée au deuxième appui. Elle doit déclencher une des attentes. |
| `attentes` | liste | oui, sauf étape de fin (interdit sur une fin) | Réponses attendues, testées dans l'ordre : la première qui correspond gagne. |
| `motsCles` | liste de textes | oui, dans chaque attente | Au moins un non vide. Un seul suffit pour déclencher l'attente. |
| `reaction` | texte (anglais) | oui, dans chaque attente | Ce que dit le tuteur avant de passer à la suite. |
| `suite` | texte | oui, dans chaque attente | Nom de l'étape suivante (elle doit exister). |
| `sinon` | texte (anglais) | oui, sauf étape de fin | Réponse du tuteur quand rien ne correspond ; on reste sur l'étape. |
| `fin` | `true` | oui sur au moins une étape atteignable | Marque la dernière étape. Elle a un `tuteur` et pas d'`attentes`. |
| `vocabulaire` | liste de `{ en, fr }` | non | Mots utiles du scénario. |

## Règle de correspondance des mots-clés

La réponse de l'élève et chaque mot-clé sont **normalisés** : minuscules, apostrophes typographiques (’) remplacées par `'`, ponctuation retirée (sauf `'`), espaces réduits. Un mot-clé correspond s'il apparaît en **mots entiers** dans la réponse : `"i am"` correspond à « I am Colin » mais pas à « Miami ». Les attentes sont testées dans l'ordre, la première qui correspond gagne.

Les négations courtes et longues sont **équivalentes**, dans la réponse comme dans les mots-clés : « doesn't » = « does not », « isn't » = « is not », « won't » = « will not », « can't » = « cannot » = « can not »… Un seul des deux dans `motsCles` suffit. (Conséquence : un mot-clé qui finit par un auxiliaire, comme `i do`, correspond aussi à « I don't ».)

Si l'élève se trompe 3 fois de suite sur la même étape, le moteur passe à la `suite` de la première attente en affichant le `modele`.

## Conseils

- Mets des variantes : `"i'm"`, `"i am"`, `"my name is"`.
- Évite les mots-clés d'une seule lettre (ils déclenchent trop facilement).
- Prévois 6 à 10 étapes par scénario, et au moins un embranchement quand c'est naturel.
- Ordonne les attentes de la plus précise à la plus large.

## Valider un scénario

```
node tests/valider-scenario.js app/scenarios/sc-nom.js
```

Affiche `OK` (code 0) ou la liste des erreurs, chacune avec l'id du scénario et l'étape (code 1). `node tests/run.js` valide aussi tous les ids listés dans `app/scenarios/index.js`.
