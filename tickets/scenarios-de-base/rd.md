# Ticket scenarios-de-base — 5 premiers scénarios de conversation

**Zone : contenu** · **Mode : solo** · **Dépend de : dialogue-hors-ligne**

## Objectif
Ajouter 5 scénarios dans `app/scenarios/`, entièrement en données, au format de `docs/FORMAT-SCENARIO.md`. Les niveaux vont de débutant à avancé, et les thèmes sont utiles à un étudiant en réseaux qui veut parler anglais au travail et dans la vie courante.

## Avant de commencer
- Lire `CLAUDE.md` et `docs/FORMAT-SCENARIO.md` en entier. Lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. Les 5 fichiers (dans cet ordre dans `app/scenarios/index.js`)
| id | titre (fr) | niveau | situation (le tuteur joue…) | ce que l'élève doit dire |
|----|-----------|--------|-----------------------------|--------------------------|
| `sc-se-presenter` | Se présenter | debutant | un voisin sympathique | prénom, âge, ville, études ou métier, un loisir |
| `sc-cafe` | Commander au café | debutant | un serveur dans un café à Londres | boisson, taille, sur place ou à emporter, quelque chose à manger, payer |
| `sc-support-technique` | Appeler le support informatique | intermediaire | un technicien du support d'un fournisseur d'accès | décrire une panne de Wi-Fi (depuis quand, voyants de la box, redémarrage déjà essayé), donner son numéro client, accepter un rendez-vous |
| `sc-entretien-stage` | Entretien pour un stage en réseaux | intermediaire | une recruteuse d'une entreprise IT | se présenter, ses études, une compétence technique (ex. configurer un switch, l'adressage IP), une qualité, une question à poser à la fin |
| `sc-week-end` | Raconter son week-end | avance | un collègue curieux | ce qu'on a fait (au **passé**), avec qui, ce qu'on en a pensé, ses projets pour le week-end prochain |

### 2. Règles pour chaque scénario
- Entre 6 et 10 étapes, plus l'étape de fin. Au moins **un embranchement** : une étape avec 2 attentes qui mènent à 2 étapes différentes (par exemple « sur place » ou « à emporter »).
- Le `tuteur` parle un anglais naturel et simple, adapté au niveau : 20 mots au plus par réplique, en débutant ; 30 mots au plus, sinon. Chaque réplique qui n'est pas une fin se termine par une question.
- `aide` est en français, et dit quoi répondre et avec quelle structure (« Dis depuis quand : « It's been down since … » »).
- `modele` : une réponse correcte et naturelle, qui **doit** déclencher une des attentes (le validateur le vérifie).
- `motsCles` : au moins 3 variantes par attente, quand c'est possible (formes contractées et complètes, synonymes). Pas de mot-clé d'une seule lettre.
- Le `sinon` reformule la question plus simplement, en anglais.
- `ia.role`, `ia.objectif` et `ia.premiereReplique` sont en anglais, et cohérents avec la situation du tableau.
- `vocabulaire` : entre 5 et 8 expressions clés `{ en, fr }`.
- `sc-week-end` vérifie le passé : ses mots-clés de réponse principale contiennent des verbes au prétérit (`went`, `visited`, `watched`, `played`, `stayed`…).

### 3. Vérifier
Pour chaque fichier : `node tests/valider-scenario.js app/scenarios/<id>.js` → `OK`. Puis `node tests/run.js`.

## Hors périmètre
- Interdit de modifier quoi que ce soit en dehors d'`app/scenarios/` (pas de `app/js/`, pas de `docs/`, pas de `tests/`).
- Pas de nouveau champ qui ne figure pas dans `docs/FORMAT-SCENARIO.md`. S'il en faut un, il faut s'arrêter et le signaler au router.
- Aucun contenu offensant et aucune marque réelle. Le fournisseur d'accès et l'entreprise IT sont inventés.
