# Audit de l’affichage du portfolio

27 décembre 2026 · Version locale compilée pour GitHub Pages

## Constats et corrections

| Zone | Constat | Correction |
| --- | --- | --- |
| Mise en page | Les marges de l’en-tête, du contenu et du pied de page variaient indépendamment. Plusieurs règles de grille se remplaçaient selon leur ordre. | Les trois zones utilisent une marge commune et un cadre centré de 75 rem. Les grilles dépendent de la largeur de l’espace de travail. |
| Navigation | Certains libellés mesuraient 9 à 12 px et le bouton des préférences descendait à 33 px. | Les liens passent à 14 px et les commandes ont une hauteur minimale de 44 px. Le menu passe en tiroir sous 64 rem. |
| Clavier | Le focus pouvait rester hors du tiroir. Le défilement restait bloqué après un agrandissement de fenêtre avec le menu ouvert. | Le focus passe au bouton de fermeture, le reste de la page devient inerte et le défilement est rétabli à la fermeture ou au retour sur grand écran. |
| Profil | Sur mobile, la photo, le nom et le sujet de thèse occupaient trois blocs verticaux. | Le portrait et le nom partagent une ligne. Le sujet utilise la largeur du contenu. |
| Collections | Les cartes, listes et badges avaient des espacements différents. | Les cartes partagent les mêmes rayons, espacements et niveaux de titres. Les projets passent de une à deux puis trois colonnes. |
| Formulaires | Des champs restaient trop étroits et les jours du calendrier étaient toujours en anglais. | Les champs se répartissent selon la largeur disponible. Les jours et le brouillon de contact suivent la langue choisie. |
| Retour en haut | Le défilement pouvait s’interrompre avant le début de la page. Le bouton recouvrait des dates sur petit écran. | Le bouton reste actif jusqu’en haut. Sur la page de réservation, un lien en pied de page libère le calendrier. |

## Règles à conserver

La [charte graphique](../charte_graphique_portfolio_essentielle.md) détaille les intervalles de Fibonacci. Les variables de `src/index.css` servent aux classes Tailwind et aux modules de `src/styles/`. Pour une nouvelle grille, choisir les seuils en fonction de la largeur du conteneur `workspace`. Pour une nouvelle carte, réutiliser les variables `--inset` et `--gap`.

## Contrôles effectués

- Chromium, version compilée localement. Les ressources réseau externes, dont les polices Google, étaient bloquées pendant les essais automatisés.
- 13 routes, y compris la réservation et la page introuvable. Chaque route a été contrôlée en anglais et en français, en mode clair et sombre.
- Largeurs en pixels de 320, 360, 390, 480, 600, 768, 820, 960, 1024, 1100, 1150, 1280, 1440, 1920 et 2560.
- Aucun débordement horizontal de la fenêtre, logo local manquant ou clé de traduction brute détecté lors des deux passes après correction.
- Essais complémentaires du tiroir au clavier, de la fermeture par Échap, du changement de largeur, du filtre des projets, de la traduction du brouillon, de la navigation du calendrier et du retour en haut. Accueil vérifié avec une taille de texte doublée à 1440 px.
- Compilation, ESLint, diff Git et sept tests Vitest réussis.

Ces contrôles portent sur l’interface. Aucun e-mail ni rendez-vous réel n’a été envoyé. Safari, Firefox et les appareils physiques restent à contrôler séparément.
