# Tableau des tickets

Statuts : `draft` → `ready` → `in-progress` → `done` (ou `blocked`)
Zones : `contenu` (données dans app/scenarios/ uniquement) · `moteur` (tout le reste). Jamais deux tickets `moteur` en même temps.

| id | titre | statut | mode | zone | dépend de |
|----|-------|--------|------|------|-----------|
| socle-pwa | Squelette de l'application installable (PWA) avec 4 écrans vides | done | solo | moteur | |
| publication | Publication automatique sur GitHub Pages et guide d'installation sur le téléphone | done | solo | moteur | socle-pwa |
| voix | Micro (reconnaissance vocale) et voix du tuteur (synthèse), avec repli au clavier | done | solo | moteur | socle-pwa |
| dialogue-hors-ligne | Format des scénarios, validateur et conversation hors-ligne | done | solo | moteur | voix |
| scenarios-de-base | 5 premiers scénarios de conversation | done | solo | contenu | dialogue-hors-ligne |
| correcteur | Corrections de grammaire hors-ligne pendant la conversation | done | solo | moteur | dialogue-hors-ligne |
| repetition | Exercice « Répète après moi » avec les mots mal prononcés en couleur | done | solo | moteur | correcteur |
| bilan-progression | Bilan de fin de séance, historique et série de jours | done | solo | moteur | repetition |
| mode-ia | Conversation libre avec Claude (clé API de l'utilisateur), avec repli hors-ligne | in-progress | solo | moteur | bilan-progression |
| correcteur-v2 | Raffiner le correcteur : faux positif « Does it depend » (its-depend), « Explain this to me » au lieu de « Explain to me this », faux positifs age-have (« I have 5 years in this company »), make-photo ; vérifier la mise à jour du cache parle-v1 pour les PWA déjà installées | done | solo | moteur | correcteur |
| scenarios-motscles | Resserrer les mots-clés des 5 scénarios de base (faux positifs : « please », « yes », « i'm », « it's », « had » dans les 2 branches de sc-week-end ; faux négatifs : « inside », « flat white », « hung out », « Thursday works ») | done | solo | contenu | scenarios-de-base |
| progression-robuste | Durcir progression.js : un élément null/invalide dans parle.seances (ex. '[null]') fait planter serie() (TypeError) — ignorer les entrées invalides + test | draft | solo | moteur | bilan-progression |
| scenarios-motscles-2 | Mots-clés, 2e passe : « I am a teacher », questions naturelles en entretien e6 (« What time does it start? »…), refus naturels au café (« I am not hungry », « No receipt »), « I had lunch with my family », « The food was great », « I am a hard worker », « I have 20 euros » (faux positif âge), « i'd like »/« can i have » trop larges | draft | solo | contenu | scenarios-motscles |
| normaliser-negations | Moteur : normaliser « does not/do not/is not… » ↔ « doesn't/don't/isn't… » dans Dialogue.correspond (ex. « The internet does not work » non reconnu), sans casser les scénarios existants | draft | solo | moteur | correcteur-v2 |
| correcteur-v3 | make-photo : ne pas corriger « make a photo album/book/collage » ; nuancer le commentaire de sw.js (cache HTTP GitHub Pages max-age=600, jusqu'à 10 min de retard) | draft | solo | moteur | correcteur-v2 |
