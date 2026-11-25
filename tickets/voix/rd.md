# Ticket voix — Micro (reconnaissance vocale) et voix du tuteur (synthèse), avec repli au clavier

**Zone : moteur** · **Mode : solo** · **Dépend de : socle-pwa**

## Objectif
Fournir une brique réutilisable : écouter une phrase en anglais au micro et la transformer en texte, et faire parler le tuteur à voix haute. On s'appuie sur les API du navigateur (Web Speech API), sans service payant. Si le micro n'existe pas ou est refusé, l'utilisateur peut toujours **écrire**. Ce ticket ne crée pas encore de conversation.

## Avant de commencer
- Lire `CLAUDE.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. `app/js/ui/voix.js` → `Parle.Voix.creer(fenetre, options)`
`fenetre` est l'objet `window` (ou un faux objet dans les tests). Il ne faut **jamais** utiliser le `window` global à l'intérieur : cela rend la brique testable sous Node.
`options` : `{ langue: "en-US", vitesse: 0.9 }` par défaut.
L'objet renvoyé fournit :
- `disponible()` → `{ ecoute: bool, parole: bool }`. `ecoute` est vrai si `fenetre.SpeechRecognition` ou `fenetre.webkitSpeechRecognition` existe ; `parole`, si `fenetre.speechSynthesis` existe. Si l'URL contient `?clavier=1` (lu dans `fenetre.location.search`), `ecoute` vaut toujours `false`.
- `ecouter()` → Promise `{ texte, confiance }`, pour une seule phrase (`continuous = false`, `interimResults = false`, `lang = options.langue`, `maxAlternatives = 1`). Le texte est nettoyé : espaces en trop retirés.
  Rejets possibles, avec un objet `{ code, message }` en français :
  - `micro-refuse` (`not-allowed` ou `service-not-allowed`) : « Autorise le micro dans les réglages du navigateur. »
  - `rien-entendu` (`no-speech`, ou un résultat vide) : « Je n'ai rien entendu, réessaie. »
  - `pas-de-reseau` (`network`) : « La reconnaissance vocale a besoin d'Internet. Tu peux écrire ta réponse. »
  - `indisponible` (pas d'API) : « Ton navigateur ne reconnaît pas la voix : écris ta réponse. »
  - `autre` : pour tout le reste, avec le code d'origine dans le message.
- `arreter()` : arrête une écoute en cours. La promesse en attente est alors résolue avec le texte déjà entendu, ou rejetée en `rien-entendu`.
- `dire(texte)` → Promise résolue à la fin de la lecture (`onend`), ou tout de suite si `parole` est faux. Elle choisit une voix dont `lang` commence par `en` (de préférence `en-US`), applique `vitesse`, et coupe d'abord une lecture en cours (`cancel()`).
- `enEcoute()` → bool.

### 2. Composant de saisie : `app/js/ui/saisie.js` → `Parle.Saisie.monter(conteneur, voix, surTexte)`
- Un gros bouton rond 🎤 (au moins 72 px) : un appui lance `ecouter()`, un deuxième appui fait `arreter()`. Pendant l'écoute, le bouton est animé et porte un texte accessible « J'écoute… ».
- Un bouton « ⌨️ Écrire » ouvre un champ texte et un bouton « Envoyer » (la touche Entrée envoie aussi).
- Si `disponible().ecoute` est faux, seul le champ texte est affiché, déjà ouvert.
- Chaque texte obtenu (voix ou clavier, non vide) appelle `surTexte(texte, { source: "voix"|"clavier", confiance })`.
- Les erreurs s'affichent sous le bouton (le `message` de l'erreur). Après `micro-refuse` ou `indisponible`, le champ texte s'ouvre automatiquement.

### 3. Réglages : « Tester ma voix »
Ce bloc va dans `#ecran-reglages` :
- un curseur « Vitesse du tuteur » de 0.6 à 1.2, pas 0.1, défaut 0.9, enregistré avec `Stockage` sous la clé `vitesse` ;
- un bouton « 🔊 Écouter le tuteur », qui dit « Hello! I'm your English coach. » ;
- un composant `Saisie` qui affiche « J'ai compris : <texte> » sous lui.

### 4. Tests : `tests/voix.test.js`
Avec une fausse `fenetre` : un faux `SpeechRecognition` dont le test déclenche lui-même `onresult`, `onerror` et `onend`, un faux `speechSynthesis` avec `getVoices()`, `speak()` et `cancel()`, et un faux `location.search`.
- `disponible()` dans 4 cas : rien, `webkitSpeechRecognition` seul, tout, tout + `?clavier=1`.
- `ecouter()` résout `{ texte: "hello world", confiance: 0.92 }` pour un résultat `"  hello   world "`.
- Les 4 codes d'erreur sont bien traduits (`not-allowed` → `micro-refuse`, etc.).
- `lang` de la reconnaissance vaut `"en-US"`.
- `dire()` choisit la voix `en-US` parmi `[fr-FR, en-GB, en-US]`, appelle `cancel()` avant `speak()`, et se résout sur `onend`.
- `dire()` se résout tout de suite sans `speechSynthesis`.

## Hors périmètre
- Aucune note de prononciation (ticket `repetition`) et aucune conversation (ticket `dialogue-hors-ligne`).
- Aucun service de reconnaissance externe ou payant, ni aucun enregistrement audio stocké.
