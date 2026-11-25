# Installer Parle sur le téléphone

Pour que le micro et l'installation fonctionnent sur le téléphone, l'app doit être servie en **HTTPS**. On la publie gratuitement sur GitHub Pages ; la publication est automatique à chaque `git push` sur `main`, mais seulement si les tests passent.

## Créer le dépôt GitHub
1. Créer un compte sur https://github.com si tu n'en as pas, puis créer un dépôt **public** nommé `parle`, **vide** (ne coche ni README, ni .gitignore, ni licence). Un compte gratuit ne peut publier sur Pages qu'à partir d'un dépôt public. Le dépôt ne contient aucune clé : c'est sans risque. Ta clé API Claude reste uniquement dans le téléphone.

## Envoyer le code
2. Dans le terminal, à la racine du projet (remplace `<pseudo>` par ton pseudo GitHub) :
   ```
   git remote add origin https://github.com/<pseudo>/parle.git
   git push -u origin main
   ```

## Activer GitHub Pages
3. Sur GitHub, dans ton dépôt : **Settings** → **Pages** → **Source** : choisir **GitHub Actions**.

## Attendre la publication
4. Ouvrir l'onglet **Actions** et attendre la coche verte (1 à 2 minutes). Si le workflow ne s'est pas lancé, ouvre « Publier sur GitHub Pages » et clique sur **Run workflow**. L'adresse de l'app est :
   `https://<pseudo>.github.io/parle/`

## Installer sur le téléphone
5. **Android** (Chrome) : ouvrir l'adresse → menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »). À la première conversation, autoriser le micro.
6. **iPhone** (Safari) : ouvrir l'adresse → bouton Partager → « Sur l'écran d'accueil ». Le micro peut être limité sur iPhone : le mode clavier marche toujours.

## Mettre à jour l'app
7. Après une modification, dans le terminal : `git push`. L'app se met à jour au prochain lancement avec du réseau.

## Si la coche est rouge
8. Les tests ont échoué : rien n'est publié et l'ancienne version reste en ligne. Ouvre l'exécution en échec dans l'onglet Actions, lis le message du job « tests », corrige, puis refais un `git push`.
