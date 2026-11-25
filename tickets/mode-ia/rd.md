# Ticket mode-ia — Conversation libre avec Claude (clé API de l'utilisateur), avec repli hors-ligne

**Zone : moteur** · **Mode : solo** · **Dépend de : bilan-progression**

## Objectif
Si l'utilisateur a collé **sa propre** clé API Anthropic dans les réglages, le tuteur devient Claude : il joue le rôle du scénario (`ia.role`), répond à tout ce qu'on dit et corrige les erreurs, comme Loora. Sans clé, ou en cas de panne, l'app continue avec le dialogue écrit à l'avance. Le mode hors-ligne ne doit pas changer.

## Avant de commencer
- Lire `CLAUDE.md` (surtout la règle 7 : **aucune clé dans le dépôt**), lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. Logique pure : `app/js/coeur/ia.js` → `Parle.IA`
- `construireRequete({ cle, modele, niveau, scenario, historique })` → `{ url, options }`, à passer tel quel à `fetch` :
  - `url` : `https://api.anthropic.com/v1/messages`, méthode `POST` ;
  - en-têtes : `content-type: application/json`, `x-api-key: <cle>`, `anthropic-version: 2023-06-01`, `anthropic-dangerous-direct-browser-access: true` (obligatoire pour un appel depuis le navigateur) ;
  - corps : `{ model: modele, max_tokens: 400, system, messages }`. `messages` reprend `historique` (le tuteur devient `assistant`, l'élève devient `user`) et commence **toujours** par un message `user` : si le premier message est celui du tuteur, ajouter avant lui `{ role: "user", content: "(The learner opens the app and is ready to talk.)" }`. On garde au plus les 20 derniers messages, en respectant cette règle.
  - `system` (en anglais) contient : le rôle `scenario.ia.role` ; l'objectif `scenario.ia.objectif` ; le niveau (`debutant` → « beginner (A1-A2): very simple words, short sentences », `intermediaire` → « intermediate (B1) », `avance` → « advanced (B2-C1) ») ; ces consignes : « Reply in English in 1 to 3 short sentences, then ask one question to keep the conversation going. Stay in role. The learner is a French speaker. » ; et le format de sortie : **uniquement** un objet JSON `{"reponse": "...", "corrections": [{"original": "...", "corrige": "...", "explication": "..."}], "fini": false}`, avec `explication` **en français** et en une phrase, des `corrections` limitées aux erreurs de la **dernière** réplique de l'élève (liste vide s'il n'y en a pas), et `fini: true` quand l'objectif est atteint ou après une vingtaine d'échanges.
- `lireReponse(json)` → `{ reponse, corrections, fini }`. Elle prend le texte de `json.content` (les blocs `type: "text"`), puis cherche le premier `{` et le dernier `}` pour lire le JSON. Si ce n'est pas un JSON valide, `reponse` reçoit tout le texte, avec `corrections: []` et `fini: false`. Les corrections sans `original` ou sans `corrige` sont supprimées.
- `appeler(params, fetchFn)` → Promise `{ reponse, corrections, fini }`, ou un rejet `{ code, message }` (en français) :
  - 401 → `cle-refusee` : « Clé API refusée. Vérifie-la dans les réglages. »
  - 429 → `trop-de-demandes` : « Trop de demandes ou crédit épuisé. Passage en mode hors-ligne. »
  - 400 avec « credit » dans le message d'erreur → `credit` : « Crédit API épuisé. Passage en mode hors-ligne. »
  - un autre statut ≥ 500 ou une erreur réseau → `reseau` : « Pas de connexion à l'IA. Passage en mode hors-ligne. »
  - un délai dépassé (20 s, avec `AbortController`) → `reseau`.
- **Jamais** de `console.log` de la clé, ni de la requête complète.

### 2. Réglages : bloc « Tuteur IA (facultatif) »
- Un champ `type="password"` « Clé API Anthropic », avec `autocomplete="off"`, et des boutons « Enregistrer », « Afficher/Masquer » et « Supprimer la clé ». La clé est enregistrée avec `Stockage` sous `cleApi`, et **uniquement là**.
- Un champ « Modèle », pré-rempli avec `claude-haiku-5-5` (enregistré sous `modeleIa`).
- Un menu « Mon niveau » : débutant, intermédiaire ou avancé (enregistré sous `niveau`, `intermediaire` par défaut).
- Un bouton « Tester la clé » : un appel avec un mini-historique, qui affiche « ✅ La clé fonctionne » ou le message d'erreur.
- Un texte d'aide : « La clé se crée sur console.anthropic.com (payant à l'usage, quelques centimes par séance). Elle reste uniquement sur cet appareil et n'est envoyée qu'à Anthropic. »
- Un interrupteur « Utiliser l'IA quand une clé est enregistrée » (`iaActive`, `true` par défaut).

### 3. Pendant la conversation
- Le mode IA s'applique si une clé est enregistrée, si `iaActive` est vrai et si `navigator.onLine` est vrai. Un badge « IA » ou « Hors-ligne » s'affiche dans l'en-tête de la conversation.
- En mode IA : la première réplique est `scenario.ia.premiereReplique`, lue sans appel à l'API. Ensuite, chaque réplique de l'élève est envoyée à l'API, et la `reponse` est affichée et lue à voix haute. Les corrections sont fusionnées avec celles du correcteur hors-ligne (ticket `correcteur`), sans doublon (même `corrige` en minuscules), puis affichées avec les mêmes cartes. Pendant l'attente : une bulle « … » et le micro désactivé.
- Quand `fini` vaut `true`, ou après 20 répliques de l'élève, le bouton « Voir mon bilan » s'affiche. L'élève peut aussi finir quand il veut (« Terminer »).
- En cas d'erreur `cle-refusee`, `trop-de-demandes`, `credit` ou `reseau` : le message s'affiche, puis la conversation **continue en hors-ligne** au début du script du scénario (avec le badge « Hors-ligne »). L'historique déjà affiché est gardé. L'élève n'est jamais bloqué.
- La séance est enregistrée avec `mode: "ia"` (ou `"hors-ligne"` si elle a basculé dès la première réplique).

### 4. Tests : `tests/ia.test.js`
Avec un faux `fetch` et la fausse clé `"cle-de-test"` (jamais une vraie forme de clé) :
- `construireRequete` : les 4 en-têtes exacts, l'URL, `max_tokens`, le premier message toujours `user`, la limite de 20 messages, et la présence de `ia.role`, `ia.objectif` et du niveau dans `system` ;
- `lireReponse` : un JSON propre ; un JSON entouré de texte (« Here you go: {...} ») ; un texte non-JSON → `reponse` = le texte ; une correction incomplète supprimée ;
- `appeler` : 200 → résultat ; 401, 429, 400 « credit » et 503 → les bons codes ; un `fetch` qui lève une erreur → `reseau` ; un `fetch` qui ne répond jamais → `reseau` après le délai (délai réduit dans le test grâce à un paramètre `delaiMs`) ;
- la fusion des corrections IA et hors-ligne sans doublon (si la fonction est dans `coeur/`) ;
- un test qui vérifie qu'aucun fichier de `app/js/` ne contient `console.log` avec `cle` ou `x-api-key` sur la même ligne.

## Hors périmètre
- Aucun serveur intermédiaire et aucune clé partagée ou intégrée à l'app.
- Pas de reconnaissance vocale ni de synthèse par l'IA : on garde la Web Speech API.
- Aucune modification de `dialogue.js`, `regles.js`, `prononciation.js` ni `progression.js` (sauf si un test existant le permet sans changer de comportement).
- Les scénarios ne changent pas : `ia.role`, `ia.objectif` et `ia.premiereReplique` existent déjà.
