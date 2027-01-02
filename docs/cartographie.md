# Carte du portfolio

[Pages](#pages) · [Données](#données) · [Interface](#interface) · [Formulaires](#formulaires) · [Livraison](#livraison)

Pour une page, chercher son URL dans le tableau. Pour un fait partagé, commencer par sa source dans **Données**. Les liens ouvrent les fichiers du dépôt. Les noms entre accents graves servent aussi de termes de recherche.

```mermaid
flowchart TD
  Headings["locales/en.ts · titres et descriptions"] --> Build["build/pages.ts · chemins publics et sitemap"]
  Build --> HTML["index.html"] --> Main["main.tsx · BrowserRouter"]
  Main --> App["App.tsx · Routes"]
  Registry["sections.ts · 11 sections"] --> App
  Registry --> Sidebar["Sidebar.tsx · menu et préchargement"]
  App --> Layout["PortfolioLayout.tsx · préférences et contenu"]
  Layout --> Sidebar
  Layout --> Pages["Outlet · accueil, sections, réservation, 404"]
  Data["src/data · données du portfolio"] --> Pages
  Text["i18n.ts · anglais et français"] --> Pages
  Pages --> Forms["ContactForm et BookingPage"]
  Pages --> Labs["Learning Labs · exercices JSON"]
  Labs --> Worker["Web Worker · QuickJS WebAssembly"]
  Labs --> ESP["Web Worker · algo-interpreter"]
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

[main.tsx](../src/main.tsx) monte React avec la base Vite. [App.tsx](../src/app/App.tsx) déclare l’accueil, les sections, la réservation, les redirections et la page introuvable. [sections.ts](../src/data/sections.ts) associe chaque identifiant de section à une icône Lucide, un chemin et un import dynamique. [Sidebar.tsx](../src/components/Sidebar.tsx) regroupe les liens en trois rubriques, ajoute l’accueil et précharge les sections au survol ou au focus.

| URL | Vue à ouvrir | Données et interactions |
| --- | --- | --- |
| `/` | [OverviewPage](../src/pages/OverviewPage.tsx) | Portrait, logos SnT, thèse, chiffres, projets de recherche, présentation, encadrement, temps forts et compétences. Le tableau de bord est intégré ici. |
| `/research` | [ResearchPage](../src/pages/ResearchPage.tsx) | `profile`, `researchAreas`, `AcademicTeam`. Liens vers financement, projets filtrés et publications. |
| `/projects` | [ProjectsPage](../src/pages/ProjectsPage.tsx) | `projects`, `categories`, `Technologies`. Catégorie et recherche partageables via `?category=research&q=Android`. Recherche bilingue sans accents et remise à zéro. |
| `/publications` | [PublicationsPage](../src/pages/PublicationsPage.tsx) | `publications`, DOI, citations Crossref et copie et téléchargement du [BibTeX](../src/lib/publication.ts). Lien vers la recherche pour `midandro`. |
| `/teaching` | [TeachingPage](../src/pages/TeachingPage.tsx) | `Timeline` pour les enseignements et `summerSchools` pour les écoles d’été. |
| `/labs` | [LabsPage](../src/pages/LabsPage.tsx) | [Learning Labs](#learning-labs) · catalogue filtré par `topic`, `level` et `q`. Un exercice peut être ouvert directement avec `?exercise=sum`. |
| `/students` | [StudentsPage](../src/pages/StudentsPage.tsx) | `supervisedStudents`. Lien vers le contact avec `topic=supervision` dans l’état vide. |
| `/gallery` | [GalleryPage](../src/pages/GalleryPage.tsx) | [Albums](../src/data/gallery.ts) affichés dans l’ordre éditorial. Filtre partageable `?category=panel`, couvertures différées et visionneuse tactile et clavier. Sans album, lien vers le contact. Voir [ajouter des photos](../README.md#galerie-photo). |
| `/services` | [ServicesPage](../src/pages/ServicesPage.tsx) | `services`, icônes et liens de contact selon `service.topic`. |
| `/awards` | [AwardsPage](../src/pages/AwardsPage.tsx) | Financement doctoral SnT4Dev, cotutelle, liens vers le programme et le rapport LuxDev. |
| `/experiences` | [ExperiencesPage](../src/pages/ExperiencesPage.tsx) | `Timeline` avec `experiences`, avec liens vers les projets correspondants. |
| `/education` | [EducationPage](../src/pages/EducationPage.tsx) | `Timeline` avec `education`. |
| `/contacts` | [ContactsPage](../src/pages/ContactsPage.tsx) | Portrait, affiliations, coordonnées et profils sociaux. `?topic=` présélectionne un identifiant de `contactTopics`. Le formulaire et le lien e-mail partagent le choix courant, traduit dans la langue active. Après envoi, le choix initial est rétabli. Le bouton de copie reprend uniquement `profile.email`. Le formulaire et la réservation apparaissent si le service est configuré. |
| `/booking` | [BookingPage](../src/features/booking/BookingPage.tsx) | Quatre étapes sur une même page, du motif à la date, puis à l’heure et aux coordonnées. Sans URL de service, renvoi au contact. |

**Compatibilité** — `/overview` redirige vers `/`, `/publication` vers `/publications`. Les autres chemins inconnus affichent `NotFoundPage` dans `App.tsx`.

**Ajouter une section** — créer une vue avec export par défaut, ajouter une entrée à `portfolioSections`, puis renseigner `headings[id]` (titre et introduction) et `progress[id]` dans [en.ts](../src/app/locales/en.ts) et [fr.ts](../src/app/locales/fr.ts). Le cadre commun affiche ces textes. Le build génère automatiquement l’entrée HTML et l’URL du sitemap. Vérifier les liens entrants et la rubrique du menu.

## Learning Labs

Le catalogue charge séparément [Workspace](../src/features/labs/Workspace.tsx) pour JavaScript et [EspLab](../src/features/labs/esp/EspLab.tsx) pour ESP, à l’ouverture ou dès le survol ou le focus du lien concerné. [limits.ts](../src/features/labs/limits.ts) centralise la taille du code et les limites des cas ESP.

### Algorithmes ESP

- L’interrupteur **Autocomplétion** est activé par défaut pour tous les exemples. Le choix est mémorisé sous `portfolio-labs-esp-autocomplete`. Le désactiver retire les suggestions, leurs raccourcis et la fermeture automatique des blocs, tout en conservant l’indentation et les diagnostics.
- [EspEditor](../src/features/labs/esp/EspEditor.tsx) utilise CodeMirror 6. Les styles héritent des couleurs du portfolio dans un Shadow DOM. [language.ts](../src/features/labs/esp/language.ts) gère la coloration et l’indentation. [completion.ts](../src/features/labs/esp/completion.ts) repère les déclarations même pendant la saisie et propose les blocs. Ctrl + Espace ouvre les suggestions, Entrée valide et Tab passe au champ suivant.
- Après 450 ms sans modification, [useCheck](../src/features/labs/esp/useCheck.ts) envoie le texte à une instance dédiée de [algo.worker.ts](../src/features/labs/esp/algo.worker.ts). Seul `compile` analyse le brouillon, sans exécuter les instructions. Le premier diagnostic utilise le même surlignage et les mêmes conseils que la console. L’édition et l’exécution annulent la vérification en cours.

- [input.ts](../src/features/labs/esp/input.ts) vérifie le format de la saisie interactive avant `resume`. Une valeur invalide laisse la session en attente et ne figure pas dans la console. Aligner les cinq formats avec `readValue` en cas de mise à jour du moteur. La règle sur les entiers négatifs est propre au programme Factorielle.

- `/labs/?lab=esp` ouvre [EspLab](../src/features/labs/esp/EspLab.tsx). Les [exemples](../src/features/labs/esp/examples.json) reprennent Somme, Réduction et Factorielle du paquet, avec un programme vierge. Les [libellés](../src/features/labs/esp/copy.ts) sont bilingues. Le moteur fournit les diagnostics en français.
- Le [client](../src/features/labs/esp/session.ts) utilise les messages typés `start`, `resume` et `validate`. [algo.worker.ts](../src/features/labs/esp/algo.worker.ts) exécute les programmes et les tests. Le client entrelace les nouvelles sorties et les saisies, sans rejouer les fragments précédents. Il suspend le minuteur pendant les saisies et les pauses. Arrêter, réinitialiser ou quitter l’atelier termine le Worker. Les plafonds sont de 3 s actives et 100 000 étapes par programme, 10 s pour la série, avec 1 s de marge de transport.
- **Pas à pas** — le Worker reçoit `start` avec `stepping: true`. Le générateur du moteur suspend la session avant chaque instruction. Le résultat `paused` contient `next.line`, `next.scope` et les variables locales. [EspEditor](../src/features/labs/esp/EspEditor.tsx) marque la prochaine ligne. **Suivant** envoie `resume` avec une liste vide, **Continuer** ajoute `stepping: false`. Une saisie reprend le mode courant. Les [tests du moteur en Worker](../src/features/labs/esp/examples.test.ts) comparent les deux modes.
- [output.ts](../src/features/labs/esp/output.ts) termine chaque `Afficher` par un retour à la ligne si nécessaire. Les tests comparent les lignes affichées, hors saisies, et acceptent l’absence du dernier retour dans la réponse attendue. [diagnostics.ts](../src/features/labs/esp/diagnostics.ts) explique les erreurs courantes avec des exemples. Le code et le message d’origine restent accessibles dans les détails techniques.
- [TestCases](../src/features/labs/esp/TestCases.tsx) permet de modifier jusqu’à dix cas. [cases.ts](../src/features/labs/esp/cases.ts) prépare les entrées, restaure les brouillons de tests et convertit les positions des diagnostics en indices UTF-16. Les clés locales sont `portfolio-labs-esp-<id>` et `portfolio-labs-esp-<id>-tests`.
- Le [paquet npm privé](../vendor/algo-interpreter-1.1.0.tgz) suffit à `npm ci`. Le paquet contient les sources TypeScript étendues, les tests et la compilation. L’archive initiale reste dans l’historique Git au commit `f995417`. Pour une nouvelle version, lire son `INTEGRATION.md`, vérifier ses tests, puis lancer `npm pack <dossier-extrait>/package --ignore-scripts --pack-destination vendor` depuis la racine. Installer le nouveau fichier avec `npm install ./vendor/<paquet>.tgz --ignore-scripts` et conserver le paquet et les deux manifestes npm dans le dépôt.

### JavaScript

- [Catalogue](../src/features/labs/catalog.ts) et [exercices JSON](../src/features/labs/exercises.json) — identifier chaque exercice par un `id` stable. Les deux premières paires entrée/sortie de `tests` servent d’exemples. Les énoncés sont bilingues. Les thèmes et niveaux sont traduits dans [copy.ts](../src/features/labs/copy.ts).
- [Espace de travail](../src/features/labs/Workspace.tsx) — [éditeur](../src/features/labs/Editor.tsx) avec coloration Lezer, entrée libre, console et [styles](../src/styles/labs.css). Les clés locales `portfolio-labs-code-<id>` et `portfolio-labs-solved-<id>` conservent le brouillon et les réussites lorsque le navigateur le permet.
- [Exécution](../src/features/labs/useRunner.ts) — chaque clic lance un [Worker](../src/features/labs/runner.worker.ts) qui charge [QuickJS](../src/features/labs/engine.ts) depuis les ressources du site. Une entrée par contexte, 16 Mio pour le moteur et 1 s par cas, avec arrêt de secours du Worker après 1,5 s sans réponse une fois prêt. Un arrêt manuel ou la sortie de l’exercice termine le Worker.
- **Run** appelle `solve(input)` avec la chaîne saisie. **Submit** utilise les cas JSON, compare les résultats après suppression des espaces de bord et interrompt la série en cas d’erreur d’exécution. Les tests sont publics et la progression est locale. Ce mode convient à l’entraînement individuel.

## Données

| Modification | Source à éditer | Effets à contrôler |
| --- | --- | --- |
| Identité, thèse, programme, encadreurs, coordonnées | [portfolio.ts](../src/data/portfolio.ts) → `profile` | Titres HTML, navigation, accueil, recherche, financement, contacts, rendez-vous et [AcademicTeam](../src/features/content/AcademicTeam.tsx). `phdStart` alimente aussi le parcours. Le texte de présentation est distinct. |
| Parcours, organisations, postes, diplômes | [career.ts](../src/data/career.ts) → `organisations`, `experiences`, `education` | [Timeline](../src/features/content/Timeline.tsx) partage logos, périodes et technologies. Dates au format `YYYY-MM`. `start: null` indique une activité en cours sans début connu. |
| Projets et cours | [career.ts](../src/data/career.ts) → `Entry.project`, `Entry.teaching` | `projects` et `teaching` dérivent de `experiences`. Ajouter le projet au poste associé. `platformCTO` construit les entrées Givee et PodPlayTV. |
| Écoles d’été | [teachingCourses.ts](../src/data/teachingCourses.ts) → `summerSchools` | Vérifier aussi les [temps forts](../src/features/content/Highlights.tsx), dont la liste est sélectionnée manuellement. |
| Articles, citations, étudiants, recherche, collaborations | [portfolio.ts](../src/data/portfolio.ts) → `publications`, `supervisedStudents`, `researchAreas`, `services` | Les citations sont un relevé daté avec source. Mettre à jour ensemble `count`, `indexed` et `source`. `midandro` est aussi référencé dans le parcours et les temps forts. |
| Projets scientifiques de l’accueil | `featuredResearch` dans [career.ts](../src/data/career.ts) | Deux ou trois projets de catégorie `research` avec `project.featured` (objectif, statut, contexte, destination). |
| Chiffres et profils de l’accueil | [PortfolioMetrics](../src/features/content/PortfolioMetrics.tsx) | Compte les projets, articles, établissements d’enseignement distincts et étudiants publiés. Les valeurs nulles sont masquées. Renseigner uniquement les URL confirmées de Google Scholar et ORCID dans `profile.academicProfiles`. Les citations restent sur la page Publications. |
| Compétences, technologies et marques | [Skills](../src/features/content/Skills.tsx) et [Brand](../src/features/content/Brand.tsx) | Les groupes de compétences sont éditoriaux. Les piles techniques des postes viennent de `Entry.stack`. `Brand`, `Technologies` et `OrganisationMark` assurent le rendu. |

## Interface

- **Traduction** — [i18n.ts](../src/app/i18n.ts) initialise i18next et expose `usePortfolio()`. Le site démarre en anglais. Le dictionnaire français est chargé à la demande dès l’ouverture des préférences. [main.tsx](../src/main.tsx) restaure la préférence `portfolio-language` avant le premier rendu. En cas d’échec, l’anglais reste utilisable et la préférence est conservée.
- **Textes** — [en.ts](../src/app/locales/en.ts) définit les clés et [fr.ts](../src/app/locales/fr.ts) en vérifie la structure avec TypeScript. Utiliser `copy` pour les libellés, `t` pour les variables et les pluriels avec `count`. Le menu reprend les titres de section sauf si `shortTitles` fournit un libellé court. Les données métier utilisent [LocalizedText](../src/app/types.ts).
- **Textes propres aux pages** — [contact](../src/features/content/contactCopy.ts), [réservation](../src/features/booking/bookingCopy.ts), [JavaScript](../src/features/labs/copy.ts) et [ESP](../src/features/labs/esp/copy.ts) chargent leurs libellés bilingues avec leur module. Les conseils pédagogiques ESP restent en français. Si une réponse se perd, un nouvel essai du même formulaire conserve l’objet ou la langue du premier envoi avec la même clé.
- **Cadre partagé** — [PortfolioLayout](../src/components/PortfolioLayout.tsx) gère le titre du document, la description, le thème système ou mémorisé sous `portfolio-theme`, le tiroir mobile, le focus, les préférences et le pied de page. `Suspense` affiche [PageSkeleton](../src/components/PageSkeleton.tsx) pendant l’import d’une vue. [PageBoundary](../src/components/PageBoundary.tsx) préserve la navigation en cas d’erreur. [preferences.ts](../src/app/preferences.ts) gère les navigateurs qui bloquent le stockage.
- **Outils partagés** — [useFilters](../src/app/useFilters.ts) synchronise les filtres de projets et d’exercices avec l’URL. La recherche ignore les accents et la casse. [useClipboard](../src/app/useClipboard.ts) gère les retours de copie de l’adresse et du BibTeX.
- **Styles** — [index.css](../src/index.css) charge Tailwind v4 et définit les espacements Fibonacci, la palette et les polices. [portfolio.css](../src/styles/portfolio.css) porte les thèmes `data-theme`, le menu sous 64 rem et les marges. [content.css](../src/styles/content.css) porte les pages et cartes. [forms.css](../src/styles/forms.css) contient les champs communs. Les pages chargent [contact.css](../src/styles/contact.css) ou [booking.css](../src/styles/booking.css) à la demande. Les grilles suivent la largeur du conteneur `workspace`.
- **Interactions** — [InterfaceEffects](../src/components/InterfaceEffects.tsx) et [motion.css](../src/styles/motion.css) gèrent les effets au pointeur, les apparitions, les animations et le retour en haut. Vérifier les sélecteurs lors d’un renommage de classe et conserver `prefers-reduced-motion`.
- **Images et polices** — [src/assets](../src/assets) contient le portrait, les variantes SnT, les logos et les polices variables latines. Vite génère leurs URL selon la base et la version du fichier. Les [originaux](originals) restent hors du build. [Skills](../src/features/content/Skills.tsx) réserve la place des icônes et les demande à 300 px de la section.
- **Préchargement** — [preload](../src/lib/preload.ts) évite les imports anticipés du menu, de la langue et des éditeurs hors ligne, en 2G ou en mode économie de données. Le clic reste prioritaire. Les entrées HTML préchargent Inter et le module de la page demandée. Le portrait est prioritaire sur l’accueil et la page de contact.

Pour respecter la [charte graphique](../charte_graphique_portfolio_essentielle.md), adapter les grilles à la largeur du conteneur `workspace` et réutiliser `--inset` et `--gap` pour les cartes. Vérifier les deux thèmes et langues dès 320 px, le zoom à 200 % et la navigation au clavier.

## Formulaires

Les deux interfaces utilisent [appsScript.ts](../src/lib/appsScript.ts) pour les requêtes et les erreurs réseau. Les clients vérifient ensuite les créneaux et les confirmations propres à chaque action. Le navigateur envoie du JSON par POST `text/plain` à l’URL publique `VITE_BOOKING_API_URL`. [Code.gs](../apps-script/Code.gs) distribue les actions. [Validation.gs](../apps-script/Validation.gs) vérifie les entrées et [Config.gs](../apps-script/Config.gs) définit les règles et l’accès aux propriétés privées.

| Action | Navigateur | Apps Script |
| --- | --- | --- |
| `contact` | [ContactForm](../src/features/content/ContactForm.tsx) → [contactApi.ts](../src/features/content/contactApi.ts) | [Contact.gs](../apps-script/Contact.gs) envoie aux deux boîtes configurées. Le visiteur fournit l’adresse de réponse. |
| `availability` | `BookingPage` → [bookingApi.ts](../src/features/booking/services/bookingApi.ts) | [Availability.gs](../apps-script/Availability.gs) calcule les créneaux libres et ne renvoie que les heures. Le cache des intervalles occupés dure jusqu’à 30 secondes. |
| `submit` | Même client, [types de requêtes et réponses](../src/features/booking/types/booking.ts) | [Booking.gs](../apps-script/Booking.gs) revérifie le calendrier sous verrou, crée un événement privé et appelle [Notifications.gs](../apps-script/Notifications.gs). Confirmation automatique et statut d’envoi distincts. |

**Parcours de réservation** — la sélection du jour lance la recherche des créneaux. Le bouton Retour conserve les coordonnées dans le formulaire, sans stockage persistant. Changer de motif réinitialise la date et l’heure. Seule la dernière étape envoie la réservation. En cas de conflit, retour au choix de l’heure avec le créneau indisponible retiré.

**Changer les créneaux** — aligner [bookingConfig.ts](../src/features/booking/config/bookingConfig.ts) et [meetingTypes.ts](../src/features/booking/config/meetingTypes.ts) avec `BOOKING_CONFIG` dans `Config.gs`. Vérifier les identifiants, durées, fuseau et horizon. Le serveur décide de la disponibilité. Le [calendrier](../src/features/booking/Calendar.tsx) utilise `bookingWindow` et `isBookableDate` de [availabilityRules.ts](../src/features/booking/lib/availabilityRules.ts) pour exclure les jours fermés et les dates hors du délai de 24 h à 30 jours. Changer de mois efface le créneau sélectionné. Le choix du jour suit le fuseau du Luxembourg, les heures sont affichées dans le fuseau du visiteur.

**Exploitation** — `OWNER_EMAIL` et `CONFIRMED_CALENDAR_ID` restent dans les propriétés du script. Les contrôles de fréquence et de répétition reposent sur un cache temporaire. La variable publique pointe vers le déploiement HTTPS `/exec`. Voir le [guide Apps Script](../apps-script/README.md) pour les autorisations, les anciennes clés et la mise à jour des fichiers `.gs` et du [manifeste](../apps-script/appsscript.json).

## Livraison

| Sujet | Fichiers et vérifications |
| --- | --- |
| Installation et compilation | [package.json](../package.json), [verrou npm](../package-lock.json), [TypeScript](../tsconfig.json) pour [React](../tsconfig.app.json) et [Vite](../tsconfig.node.json), [ESLint](../eslint.config.js). `npm ci --ignore-scripts`, puis `npm run dev`. |
| Routage et sécurité | [vite.config.ts](../vite.config.ts) calcule la base à partir de `GITHUB_REPOSITORY` ou de `VITE_BASE_PATH`, valide l’URL Apps Script et injecte la politique de sécurité lors du build. Tester la racine et un sous-chemin lors d’un changement de base. |
| Référencement | [index.html](../index.html) et [favicon](../public/favicon.svg). [build/pages.ts](../build/pages.ts) crée les entrées HTML, `dist/404.html`, `dist/robots.txt` et `dist/sitemap.xml` selon la base Vite. [pageMeta.ts](../src/lib/pageMeta.ts) synchronise les métadonnées pendant la navigation. Vérifier le domaine si l’hébergement change. |
| Cache navigateur | [main.tsx](../src/main.tsx) enregistre `sw.js` après le chargement en production. [pages.ts](../build/pages.ts) fournit au [service worker](../build/cache-worker.js) la liste des fichiers versionnés de Vite. Les réponses valides sont mises en cache à la demande, par base de déploiement. À l’activation, les fichiers obsolètes sont retirés. HTML, API et formulaires restent hors de ce cache. |
| Publication | [deploy.yml](../.github/workflows/deploy.yml) sur `main` · Node 22, installation, audit npm, ESLint, tests, build, vérification des fichiers produits et livraison de `dist/` à GitHub Pages. Apps Script a son propre déploiement. |

### Vérifications ciblées

| Changement | Commande depuis la racine |
| --- | --- |
| [Routes et dictionnaires](../src/data/sections.test.ts) et [changement de langue](../src/app/i18n.test.ts) | `npm test -- src/data/sections.test.ts src/app/i18n.test.ts` |
| [Exercices et moteur JavaScript](../src/features/labs/engine.test.ts) | `npm test -- src/features/labs` · ajouter une solution de référence à chaque nouvel exercice. |
| [Éditeur ESP](../src/features/labs/esp/editor.test.ts), [sessions ESP](../src/features/labs/esp/session.test.ts) et [exemples](../src/features/labs/esp/examples.test.ts) | `npm test -- src/features/labs/esp` · le [Worker de test Node](../src/features/labs/esp/fixtures.worker.mjs) vérifie les exemples avec le paquet fourni. Vérifier également la ressaisie, le surlignage et l’arrêt dans le navigateur. |
| Données, chronologies et logos | `npm test -- src/data/career.test.tsx` |
| BibTeX et références | `npm test -- src/lib/publication.test.ts` |
| Contact, cohérence des paramètres de réservation, délais et chevauchements avec les services Google simulés | `npm test -- src/features/content/contactApi.test.ts` |
| Dates et jours ouvrés du calendrier | `npm test -- src/features/booking/lib/availabilityRules.test.ts` |
| Ensemble du code | `npm run lint && npm test && npm run build` |

Pour l’interface, vérifier la page touchée en anglais et en français, en clair et en sombre, sur mobile et ordinateur. Utiliser `npm run preview` après compilation pour contrôler le rendu de production. Garder les secrets hors du dépôt et vérifier le [fichier d’exclusions](../.gitignore).
