# Ticket repetition — Exercice « Répète après moi » avec les mots mal prononcés en couleur

**Zone : moteur** · **Mode : solo** · **Dépend de : correcteur**

## Objectif
Donner un retour sur la prononciation, sans service payant. Le tuteur dit une phrase modèle, l'élève la répète au micro, et on compare ce que la reconnaissance vocale a compris avec la phrase attendue. Les mots qu'elle n'a pas reconnus sont signalés comme « à retravailler ». Ce n'est pas une vraie analyse de l'accent : l'interface le dit honnêtement.

## Avant de commencer
- Lire `CLAUDE.md`, lancer `node tests/run.js` (doit passer).

## Ce qu'il faut faire

### 1. Comparaison : `app/js/coeur/prononciation.js` → `Parle.Prononciation.comparer(attendu, entendu)`
- Les deux textes passent par `Parle.Dialogue.normaliser`. Les contractions sont développées avant la comparaison : `i'm`→`i am`, `you're`→`you are`, `it's`→`it is`, `don't`→`do not`, `can't`→`cannot`, `i've`→`i have`, `that's`→`that is`, `we're`→`we are`, `they're`→`they are`, `isn't`→`is not`.
- On aligne les mots attendus et entendus par une plus longue sous-séquence commune (programmation dynamique).
- Le résultat est `{ score, mots: [{ mot, ok }], manquants: [mot] }` :
  - `mots` : les mots **attendus** (dans leur forme d'origine, avant le développement des contractions), chacun avec `ok: true` s'il a été reconnu ;
  - un mot contracté (`I'm`) compte pour **un** mot attendu, et il est `ok` si toutes ses parties développées (`i`, `am`) sont reconnues ;
  - `score` : un entier de 0 à 100, égal à 100 × (mots attendus reconnus) / (mots attendus), arrondi ;
  - `manquants` : les mots attendus non reconnus, sans doublons.
- Un mot attendu est aussi `ok` s'il diffère du mot entendu d'une seule lettre et qu'il fait au moins 5 lettres (`colour`/`color`, `organise`/`organize`).
- Un nombre écrit en chiffres et le même nombre en lettres sont équivalents, de 0 à 20 (`3` ≡ `three`).

### 2. Dans l'écran de conversation
- Sur chaque bulle du tuteur qui a un `modele`, un bouton « 🔁 Répéter » apparaît, ainsi que sur la carte de correction (on répète alors la phrase **corrigée**).
- Au premier appui, le tuteur dit la phrase (`Voix.dire`, vitesse lente : 0.8 × la vitesse réglée), puis le micro s'ouvre automatiquement.
- Le résultat s'affiche dans un panneau : la phrase, avec chaque mot en vert (`ok`) ou en rouge souligné (`!ok`), le score « 85 % », et un message selon le score : ≥ 90 « Excellent ! », ≥ 70 « Presque ! Réessaie les mots en rouge. », sinon « Écoute encore et réessaie. ».
- Un appui sur un mot rouge le fait dire seul, lentement.
- En petit sous le panneau, ce texte est toujours affiché : « Basé sur ce que la reconnaissance vocale a compris, pas sur une analyse de l'accent. »
- Cet exercice n'avance pas le dialogue et n'est pas compté comme une réplique.
- En mode clavier (`disponible().ecoute` faux), le bouton « 🔁 Répéter » est masqué.
- Les mots manquants de la séance s'accumulent dans `motsARetravailler()` de la séance, sans doublons, pour le futur bilan.

### 3. Tests : `tests/prononciation.test.js`
- Phrase identique → score 100, `manquants` vide.
- « My name is Colin » contre « my name colin » → score 75, `manquants` = `["is"]`.
- Contractions : « I'm from Brussels » contre « I am from Brussels » → 100, et l'inverse aussi.
- Mot à une lettre près (≥ 5 lettres) : « favourite » contre « favorite » → ok, mais « cat » contre « cut » → pas ok.
- Nombres : « I have 3 brothers » contre « I have three brothers » → 100.
- Ordre : « I like tea » contre « tea I like » → le score est inférieur à 100 (l'alignement respecte l'ordre).
- Texte entendu vide → score 0, et tous les mots sont manquants.
- `mots` garde la forme d'origine : pour « I'm here », le premier mot vaut `"I'm"`.

## Hors périmètre
- Aucun service externe d'analyse de la prononciation, ni aucun enregistrement audio sauvegardé.
- Le contenu des scénarios et le correcteur de grammaire ne changent pas : leurs tests restent identiques.
