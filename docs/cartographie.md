# Carte du portfolio

[Pages](#pages) · [Données](#données) · [Interface](#interface) · [Formulaires](#formulaires) · [Livraison](#livraison)

Pour une page, chercher son URL dans le tableau. Pour un fait partagé, commencer par sa source dans **Données**. Les liens ouvrent les fichiers du dépôt. Les noms entre accents graves servent aussi de termes de recherche.

```mermaid
flowchart TD
  HTML["index.html"] --> Main["main.tsx · BrowserRouter"]
  Main --> App["App.tsx · Routes"]
  Registry["sections.ts · 10 sections"] --> App
  Registry --> Sidebar["Sidebar.tsx · menu et préchargement"]
  App --> Layout["PortfolioLayout.tsx · préférences et contenu"]
  Layout --> Sidebar
  Layout --> Pages["Outlet · accueil, sections, réservation, 404"]
  Data["src/data · données du portfolio"] --> Pages
  Text["i18n.ts · anglais et français"] --> Pages
  Pages --> Forms["ContactForm et BookingPage"]
  Forms --> HTTP["lib/appsScript.ts · POST"]
  HTTP --> API["Code.gs · doPost"]
  API --> Contact["Contact.gs"]
  API --> Slots["Availability.gs"]
  API --> Booking["Booking.gs"]
  Booking --> Slots
  Slots --> Calendar["Google Agenda"]
  Booking --> Calendar
  Booking --> Notify["Notifications.gs"]
  Notify --> Mail["MailApp"]
  Contact --> Mail
```

## Pages

[main.tsx](../src/main.tsx) monte React avec la base Vite. [App.tsx](../src/app/App.tsx) déclare l’accueil, les sections, la réservation, les redirections et la page introuvable. [sections.ts](../src/data/sections.ts) associe chaque identifiant de section à une icône Lucide, un chemin et un import dynamique. [Sidebar.tsx](../src/components/Sidebar.tsx) ajoute l’accueil et précharge les sections au survol ou au focus.

| URL | Vue à ouvrir | Données et interactions |
| --- | --- | --- |
| `/` | [OverviewPage](../src/pages/OverviewPage.tsx) | Portrait, logos SnT, thèse, présentation, encadrement, chiffres, temps forts et compétences. Le tableau de bord est intégré ici. |
| `/research` | [ResearchPage](../src/pages/ResearchPage.tsx) | `profile`, `researchAreas`, `AcademicTeam`. Liens vers financement, projets filtrés et publications. |
| `/projects` | [ProjectsPage](../src/pages/ProjectsPage.tsx) | `projects`, `categories`, `Technologies`. Filtre partageable `?category=research`, recherche locale bilingue sans accents avec `useDeferredValue`. |
| `/publications` | [PublicationsPage](../src/pages/PublicationsPage.tsx) | `publications`, DOI, citations Crossref et copie du [BibTeX](../src/lib/publication.ts). Lien vers la recherche pour `midandro`. |
| `/teaching` | [TeachingPage](../src/pages/TeachingPage.tsx) | `Timeline` pour les enseignements et `summerSchools` pour les écoles d’été. |
| `/students` | [StudentsPage](../src/pages/StudentsPage.tsx) | `supervisedStudents`. État vide prévu quand aucun encadrement n’est publiable. |
| `/services` | [ServicesPage](../src/pages/ServicesPage.tsx) | `services`, icônes par position et lien vers le contact. |
| `/awards` | [AwardsPage](../src/pages/AwardsPage.tsx) | Financement doctoral SnT4Dev, cotutelle, liens vers le programme et le rapport LuxDev. |
| `/experiences` | [ExperiencesPage](../src/pages/ExperiencesPage.tsx) | `Timeline` avec `experiences`, y compris les responsabilités de CTO. |
| `/education` | [EducationPage](../src/pages/EducationPage.tsx) | `Timeline` avec `education`. |
| `/contacts` | [ContactsPage](../src/pages/ContactsPage.tsx) | `profile`, coordonnées, affiliations, liens professionnels et `ContactForm`. |
| `/booking` | [BookingPage](../src/features/booking/BookingPage.tsx) | Route chargée à la demande, hors menu et hors sitemap. Calendrier, créneaux, formulaire et confirmation. |

**Compatibilité** — `/overview` redirige vers `/`, `/publication` vers `/publications`. Les autres chemins inconnus affichent `NotFoundPage` dans `App.tsx`.

**Ajouter une section** — créer une vue avec export par défaut, ajouter une entrée à `portfolioSections`, puis renseigner dans les deux langues `pageCopy[langue][id]` et `progress[id]`. Le cadre commun fournit le titre et l’introduction. Vérifier les liens entrants et le [sitemap](../public/sitemap.xml) si la page doit être indexée.

## Données

| Modification | Source à éditer | Effets à contrôler |
| --- | --- | --- |
| Identité, thèse, programme, encadreurs, coordonnées | [portfolio.ts](../src/data/portfolio.ts) → `profile` | Accueil, recherche, financement, contacts et [AcademicTeam](../src/features/content/AcademicTeam.tsx). `phdStart` alimente aussi le parcours. Le texte de présentation est distinct. |
| Parcours, organisations, postes, diplômes | [career.ts](../src/data/career.ts) → `organisations`, `experiences`, `education` | [Timeline](../src/features/content/Timeline.tsx) partage logos, périodes et technologies. Dates au format `YYYY-MM`. `start: null` indique une activité en cours sans début connu. |
| Projets et cours | [career.ts](../src/data/career.ts) → `Entry.project`, `Entry.teaching` | `projects` et `teaching` dérivent de `experiences`. Ajouter le projet au poste associé. `platformCTO` construit les entrées Givee et PodPlayTV. |
| Écoles d’été | [teachingCourses.ts](../src/data/teachingCourses.ts) → `summerSchools` | Vérifier aussi les [temps forts](../src/features/content/Highlights.tsx), dont la liste est sélectionnée manuellement. |
| Articles, citations, étudiants, recherche, collaborations | [portfolio.ts](../src/data/portfolio.ts) → `publications`, `supervisedStudents`, `researchAreas`, `services` | Les citations sont un relevé daté avec source. Mettre à jour ensemble `count`, `indexed` et `source`. `midandro` est aussi référencé dans le parcours et les temps forts. |
| Chiffres de l’accueil | [PortfolioMetrics](../src/features/content/PortfolioMetrics.tsx) | Compte les projets, articles, citations cumulées, établissements d’enseignement distincts et étudiants publiés. Les valeurs nulles sont masquées. |
| Compétences, technologies et marques | [Skills](../src/features/content/Skills.tsx) et [Brand](../src/features/content/Brand.tsx) | Les groupes de compétences sont éditoriaux. Les piles techniques des postes viennent de `Entry.stack`. `Brand`, `Technologies` et `OrganisationMark` assurent le rendu. |

## Interface

- **Traduction** — [i18n.ts](../src/app/i18n.ts) initialise i18next et expose `usePortfolio()`. Anglais par défaut, préférence `portfolio-language`. [types.ts](../src/app/types.ts) définit `Language`, `Theme` et `LocalizedText`.
- **Texte à modifier** — [translations.ts](../src/app/translations.ts) pour la navigation et la progression, [pageCopy.ts](../src/features/content/pageCopy.ts) pour les titres, introductions et textes éditoriaux, [contactCopy.ts](../src/features/content/contactCopy.ts) pour les libellés et retours du formulaire. `pageTitle(id)` cherche d’abord la clé courte puis `content.<id>.0`. Certains textes restent locaux dans `AwardsPage` et `BookingPage`.
- **Cadre partagé** — [PortfolioLayout](../src/components/PortfolioLayout.tsx) gère le titre du document, la description, le thème système ou mémorisé sous `portfolio-theme`, le tiroir mobile, le focus, les préférences et le pied de page. `Suspense` affiche [PageSkeleton](../src/components/PageSkeleton.tsx) pendant l’import d’une vue.
- **Styles** — [index.css](../src/index.css) charge Tailwind v4 et définit les espacements Fibonacci, la palette et les polices. [portfolio.css](../src/styles/portfolio.css) porte les thèmes `data-theme`, le menu sous 64 rem et les marges. [content.css](../src/styles/content.css) porte les pages et cartes. [forms.css](../src/styles/forms.css) porte le contact et le calendrier. Les grilles suivent la largeur du conteneur `workspace`.
- **Interactions** — [InterfaceEffects](../src/components/InterfaceEffects.tsx) et [motion.css](../src/styles/motion.css) gèrent les effets au pointeur, les apparitions, les animations et le retour en haut. Vérifier les sélecteurs lors d’un renommage de classe et conserver `prefers-reduced-motion`.
- **Images** — [publicAsset](../src/lib/assets.ts) préfixe les chemins selon la base Vite. [img](../public/assets/img) contient le portrait et les variantes SnT. Les autres marques sont dans [institutions](../public/assets/institutions), [devicon](../public/assets/devicon) et [simple-icons](../public/assets/simple-icons). Les fichiers de `public/` sont diffusés tels quels.

Références visuelles · [Charte](../charte_graphique_portfolio_essentielle.md) · [Audit d’affichage historique](audit-affichage.md)

## Formulaires

Les deux interfaces utilisent [appsScript.ts](../src/lib/appsScript.ts). Le navigateur envoie du JSON par POST `text/plain` à l’URL publique `VITE_BOOKING_API_URL`. [Code.gs](../apps-script/Code.gs) distribue les actions. [Validation.gs](../apps-script/Validation.gs) vérifie les entrées et [Config.gs](../apps-script/Config.gs) définit les règles et l’accès aux propriétés privées.

| Action | Navigateur | Apps Script |
| --- | --- | --- |
| `contact` | [ContactForm](../src/features/content/ContactForm.tsx) → [contactApi.ts](../src/features/content/contactApi.ts) | [Contact.gs](../apps-script/Contact.gs) envoie aux deux boîtes configurées. Le visiteur fournit l’adresse de réponse. |
| `availability` | `BookingPage` → [bookingApi.ts](../src/features/booking/services/bookingApi.ts) | [Availability.gs](../apps-script/Availability.gs) calcule les créneaux libres et ne renvoie que les heures. Le cache des intervalles occupés dure jusqu’à 30 secondes. |
| `submit` | Même client, [types de requêtes et réponses](../src/features/booking/types/booking.ts) | [Booking.gs](../apps-script/Booking.gs) revérifie le calendrier sous verrou, crée un événement privé et appelle [Notifications.gs](../apps-script/Notifications.gs). Confirmation automatique et statut d’envoi distincts. |

**Changer les créneaux** — aligner [bookingConfig.ts](../src/features/booking/config/bookingConfig.ts) et [meetingTypes.ts](../src/features/booking/config/meetingTypes.ts) avec `BOOKING_CONFIG` dans `Config.gs`. Vérifier les identifiants, durées, fuseau et horizon. Le serveur décide de la disponibilité. Les fonctions de [availabilityRules.ts](../src/features/booking/lib/availabilityRules.ts) sont utilisées par les tests uniquement.

**Exploitation** — `OWNER_EMAIL` et `CONFIRMED_CALENDAR_ID` restent dans les propriétés du script. Les contrôles de fréquence et de répétition reposent sur un cache temporaire. La variable publique pointe vers le déploiement HTTPS `/exec`. Voir le [guide Apps Script](../apps-script/README.md) pour les autorisations, les anciennes clés et la mise à jour des fichiers `.gs` et du [manifeste](../apps-script/appsscript.json).

## Livraison

| Sujet | Fichiers et vérifications |
| --- | --- |
| Installation et compilation | [package.json](../package.json), [verrou npm](../package-lock.json), [TypeScript](../tsconfig.json) pour [React](../tsconfig.app.json) et [Vite](../tsconfig.node.json), [ESLint](../eslint.config.js). `npm ci --ignore-scripts`, puis `npm run dev`. |
| Routage et sécurité | [vite.config.ts](../vite.config.ts) calcule la base à partir de `GITHUB_REPOSITORY` ou de `VITE_BASE_PATH`, valide l’URL Apps Script et injecte la politique de sécurité lors du build. Tester la racine et un sous-chemin lors d’un changement de base. |
| Référencement | [index.html](../index.html), [favicon](../public/favicon.svg), [robots.txt](../public/robots.txt) et [sitemap.xml](../public/sitemap.xml). Les URL absolues sont écrites pour le domaine à la racine. Vérifier ces fichiers si l’adresse publique change. |
| Publication | [deploy.yml](../.github/workflows/deploy.yml) sur `main` · Node 22, installation, audit npm, tests, build, copie de `index.html` vers `404.html` et livraison de `dist/` à GitHub Pages. Apps Script a son propre déploiement. |

### Vérifications ciblées

| Changement | Commande depuis la racine |
| --- | --- |
| Données, chronologies et logos | `npm test -- src/data/career.test.tsx` |
| BibTeX et références | `npm test -- src/lib/publication.test.ts` |
| Contact et réservation, services Google simulés | `npm test -- src/features/content/contactApi.test.ts` |
| Règles de dates et chevauchements | `npm test -- src/features/booking/lib/availabilityRules.test.ts` |
| Ensemble du code | `npm run lint && npm test && npm run build` |

Pour l’interface, vérifier la page touchée en anglais et en français, en clair et en sombre, sur mobile et ordinateur. Utiliser `npm run preview` après compilation pour contrôler le rendu de production. Garder les secrets hors du dépôt et vérifier le [fichier d’exclusions](../.gitignore).
