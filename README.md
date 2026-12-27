# Babacar Thioye — Portfolio

Portfolio bilingue (français/anglais) réalisé avec React, TypeScript, Vite,
Tailwind CSS et Lucide React. Le contenu publiable est centralisé dans
`src/data/`.

## Développement

```sh
npm install
npm run dev
```

## Vérification et production

```sh
npm run lint
npm run test
npm run build
npm run preview
```

## Pages

- `/` — Vue d’ensemble
- `/research` — Recherche
- `/projects` — Projets
- `/publications` — Publications
- `/teaching` — Enseignement et écoles d’été
- `/students` — Étudiants encadrés
- `/services` — Collaborations
- `/awards` — Financement doctoral
- `/experiences` — Expériences
- `/education` — Formation
- `/contacts` — Contacts
- `/booking` — Demande de rendez-vous et confirmation automatique

## Organisation du code

- `src/app/` — routes, traductions et préférences globales
- `src/components/` — mise en page et navigation latérale
- `src/data/` — données factuelles et contenu publiable
- `src/pages/` — pages du portfolio
- `src/features/content/` — composants éditoriaux réutilisables
- `src/features/booking/` — interface et client de réservation
- `apps-script/` — service calendrier et e-mails séparé
- `src/styles/` — styles de l’application

Les traductions d’interface sont dans `src/app/translations.ts`, les textes de
page dans `src/features/content/pageCopy.ts` et les chemins dans `src/data/sections.ts`.
Les expériences et formations de `src/data/career.ts` alimentent les chronologies,
les projets, les cours et les indicateurs. Une date de fin absente indique une
activité en cours. Les écoles d’été sont dans `src/data/teachingCourses.ts`.
Les publications, coordonnées et affiliations sont dans `src/data/portfolio.ts`.

## Identité visuelle

Les marques servent à identifier les outils et établissements. Le portrait
provient du CV de Babacar Thioye. Le PDF, les coordonnées des références
et l’adresse personnelle restent hors du site.

- [Simple Icons 16.41.0](https://github.com/simple-icons/simple-icons/tree/16.41.0) — Odoo, OWASP et VMware, [licence](public/assets/simple-icons/LICENSE.md).
- [Devicon 2.18.0](https://github.com/devicons/devicon/tree/v2.18.0) — sélection de SVG, [licence MIT](public/assets/devicon/LICENSE).
- [UCAD](https://esp.sn/wp-content/uploads/2015/03/logo_ucad_bleu.png) — emblème utilisé par l’ESP.
- [UN-CHK](https://www.unchk.sn/wp-content/uploads/2020/02/Logo_UN-Horizontal-300x71.png) et [Université Alioune Diop](https://www.uadb.edu.sn/images/logo-UADB.png) — logos institutionnels.
- SnT — variantes fournies dans `public/assets/img/`.

Les logos sont servis localement. Les composants de `src/features/content/Brand.tsx` utilisent `publicAsset` pour respecter le chemin de base de GitHub Pages.

## Formulaire de contact

La page `/contacts` utilise le même service Apps Script que les réservations.
Le bouton envoie le message à l’adresse Gmail définie dans `OWNER_EMAIL` et à
l’adresse universitaire. Le lien de contact direct reste accessible si le
service est indisponible. Pour activer l’envoi, suivre les
[instructions de mise à jour](apps-script/README.md#contact-form).
Pour tester localement, renseigner l’URL publique dans `VITE_BOOKING_API_URL`
dans un fichier `.env.local` et redémarrer Vite.

## Réservations

La page `/booking` n’affiche jamais de faux créneaux. Son interface est prête,
mais le service reste indisponible tant que `VITE_BOOKING_API_URL` n’est pas
configuré lors du build. Le code Google Apps Script et les instructions de
déploiement sont dans [`apps-script/README.md`](apps-script/README.md).
La confirmation d’un créneau et la remise effective des e-mails sont affichées
séparément. Après une modification des fichiers `apps-script/`, recopier le
code dans le projet Apps Script puis créer une nouvelle version de déploiement :
un déploiement GitHub Pages ne met pas Apps Script à jour.

## Déploiement GitHub Pages à la racine

Pour publier le site à `https://babacarthioye.github.io/`, le dépôt qui porte
ce code doit impérativement être nommé `babacarthioye.github.io`. GitHub Pages
publie un dépôt de projet à `https://babacarthioye.github.io/<nom-du-dépôt>/`;
ce préfixe ne peut pas être supprimé depuis Vite ou GitHub Actions.

1. Créer (ou renommer vers) le dépôt `babacarthioye.github.io` sous le compte
   `babacarthioye`.
2. Pousser la branche `main`.
3. Dans **Settings → Pages**, choisir **GitHub Actions** comme source.

Le workflow inclus construit le site, publie l’artefact Pages et ajoute une
copie `404.html` pour que les routes React soient rendues lors d’un accès
direct. Il détecte automatiquement le nom du dépôt : le dépôt actuel produit
les assets sous `/portfolio-babacar/`, tandis que le dépôt
`babacarthioye.github.io` les produira à la racine. Pour un build local qui
reproduit le site de projet actuel : `VITE_BASE_PATH=/portfolio-babacar/ npm run build`.
