# Travailler sur le portfolio de Babacar Thioye

Commencer par `git status -sb` et la rubrique utile de la [carte du projet](docs/cartographie.md). Ouvrir ensuite les fichiers concernés et leurs appelants directs. Utiliser `rg` sur un symbole, une clé ou une classe pour vérifier ses usages. Élargir la lecture si le changement est transversal ou si le code contredit la carte.

| Besoin | Premier point d’entrée |
| --- | --- |
| Page ou navigation | [Routes et pages](docs/cartographie.md#pages) · `src/data/sections.ts` |
| CV, thèse, projets, indicateurs | [Données](docs/cartographie.md#données) · `src/data/portfolio.ts` et `src/data/career.ts` |
| Texte, langue, thème, mobile, effets | [Interface](docs/cartographie.md#interface) · `src/app/i18n.ts` et `src/index.css` |
| Contact, rendez-vous, sécurité | [Formulaires](docs/cartographie.md#formulaires) · `src/lib/appsScript.ts` et `apps-script/Code.gs` |
| Compilation, tests, production | [Livraison](docs/cartographie.md#livraison) · `vite.config.ts` et `.github/workflows/deploy.yml` |

## Conventions du projet

- Répondre en français par défaut. Le site démarre en anglais et prend aussi en charge le français. Préserver les deux langues et les deux thèmes.
- Privilégier les changements courts. Réutiliser les données, composants et styles existants. Éviter les nouvelles dépendances pour une tâche simple.
- Garder les informations du parcours vérifiables. Ne pas inventer de dates, citations ou encadrements. Respecter la [charte](charte_graphique_portfolio_essentielle.md) pour les changements visuels.
- Les variables `VITE_*` sont publiques. Tester les formulaires avec des services simulés. Le site et Apps Script se publient séparément.
- Vérifier les changements avec les tests concernés. Pour une modification du code livré, lancer `npm run lint`, `npm test` et `npm run build`. Ne pas éditer `dist/` ou `node_modules/`.
- Si une route, une source de données, un flux ou une commande change, actualiser la rubrique correspondante de la carte dans le même changement. Le code fait foi.
