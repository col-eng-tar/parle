# Tableau des tickets

Statuts : `draft` → `ready` → `in-progress` → `done` (ou `blocked`)
Zones : `contenu` (données dans app/scenarios/ uniquement) · `moteur` (tout le reste). Jamais deux tickets `moteur` en même temps.

| id | titre | statut | mode | zone | dépend de |
|----|-------|--------|------|------|-----------|
| socle-pwa | Squelette de l'application installable (PWA) avec 4 écrans vides | ready | solo | moteur | |
| publication | Publication automatique sur GitHub Pages et guide d'installation sur le téléphone | ready | solo | moteur | socle-pwa |
| voix | Micro (reconnaissance vocale) et voix du tuteur (synthèse), avec repli au clavier | ready | solo | moteur | socle-pwa |
| dialogue-hors-ligne | Format des scénarios, validateur et conversation hors-ligne | ready | solo | moteur | voix |
| scenarios-de-base | 5 premiers scénarios de conversation | ready | solo | contenu | dialogue-hors-ligne |
| correcteur | Corrections de grammaire hors-ligne pendant la conversation | ready | solo | moteur | dialogue-hors-ligne |
| repetition | Exercice « Répète après moi » avec les mots mal prononcés en couleur | ready | solo | moteur | correcteur |
| bilan-progression | Bilan de fin de séance, historique et série de jours | ready | solo | moteur | repetition |
| mode-ia | Conversation libre avec Claude (clé API de l'utilisateur), avec repli hors-ligne | ready | solo | moteur | bilan-progression |
