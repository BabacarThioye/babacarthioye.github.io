# Babacar Thioye — Portfolio

Portfolio bilingue (français/anglais) réalisé avec React, TypeScript, Vite,
Tailwind CSS et Lucide React. La [carte du projet](docs/cartographie.md) relie chaque page à ses données,
ses composants, ses styles et ses tests.

## Développement

```sh
npm ci --ignore-scripts
npm run dev
```

## Vérification et production

```sh
npm run lint
npm run test
npm run build
npm run preview
```

## Learning Labs

### Algorithmes ESP

Ouvrir `/labs/?lab=esp`, choisir **Somme** et lancer **Exécuter**. Entrer
`5` puis `8` aux invites pour obtenir « La somme est 13 ». **Arrêter** termine
la session, y compris pendant une saisie. Cliquer sur un diagnostic pour
sélectionner le passage en cause dans l’éditeur. Les diagnostics ESP expliquent
en français la cause et la correction. Les codes sont dans les détails techniques.
En cas de saisie invalide, corriger la valeur puis appuyer sur Entrée pour
poursuivre la même session. Factorielle demande un nouvel entier si le précédent
est négatif.

**Pas à pas** suspend le programme avant la première instruction exécutable.
**Suivant** ou Entrée sur ce bouton exécute la ligne surlignée. Les déclarations
et commentaires sont ignorés. Les boucles reviennent à leur condition et les
appels montrent les variables du sous-programme. **Continuer** reprend le mode
normal dans la même session. Le temps de lecture et de saisie est exclu du délai.

Chaque `Afficher` termine sa ligne. Les arguments d’une même instruction restent
ensemble. La console indique aussi les valeurs saisies sur des lignes préfixées par `›`.
**Tester** vérifie uniquement les lignes affichées. Les espaces et les lignes
vides comptent, le dernier retour à la ligne est facultatif. Le programme et
les tests sont mémorisés localement pour chaque exemple si le stockage est autorisé.
Le [paquet local](vendor/algo-interpreter-1.1.0.tgz) est installé par `npm ci`.
Le moteur s’exécute exclusivement dans son propre Web Worker.

### JavaScript

Ouvrir `/labs/` pour parcourir les exercices ou `/labs/?exercise=sum` pour démarrer.
Écrire une fonction JavaScript synchrone `solve(input)` qui renvoie la réponse.
**Run** utilise l’entrée personnalisée et **Submit** vérifie tous les cas de l’exercice.
Le moteur QuickJS s’exécute dans un Web Worker, sans serveur supplémentaire.
Les tests sont publics. Les brouillons et les réussites restent dans le navigateur.
Voir la [carte du module](docs/cartographie.md#learning-labs) pour ajouter un exercice.

## Organisation du code

Pour une modification ciblée, consulter les [pages et routes](docs/cartographie.md#pages),
les [données partagées](docs/cartographie.md#données), l’[interface bilingue](docs/cartographie.md#interface),
les [formulaires](docs/cartographie.md#formulaires) ou les [tests et déploiements](docs/cartographie.md#livraison).

## Galerie photo

La page `/gallery/` affiche les albums dans l’ordre de [gallery.ts](src/data/gallery.ts).
Placer les images destinées à la publication dans `src/assets/gallery/` et les importer
dans ce fichier. Préférer des photos WebP sans coordonnées GPS. Exemple à adapter
dans le tableau `albums`, avec un identifiant unique par événement.

```ts
import photo from '../assets/gallery/atelier.webp'

export const albums: Album[] = [{
  id: 'atelier',
  category: 'workshop',
  title: { en: 'Workshop title', fr: 'Titre de l’atelier' },
  photos: [{
    src: photo,
    description: { en: 'Photo description', fr: 'Description de la photo' },
  }],
}]
```

Les catégories disponibles sont `conference`, `panel`, `workshop` et `other`.
Chaque album accepte une date `date` au format `AAAA-MM-JJ`, un lieu `location`
et une miniature `cover` importée séparément. Sans miniature, la première photo
sert de couverture. Le champ `credit` permet d’indiquer le photographe par image.

## Identité visuelle

Les marques servent à identifier les outils et établissements. Le portrait
provient du CV de Babacar Thioye. Le PDF, les coordonnées des références
et l’adresse personnelle restent hors du site.

- [Simple Icons 16.41.0](https://github.com/simple-icons/simple-icons/tree/16.41.0) — Odoo, OWASP et VMware, [licence](public/assets/simple-icons/LICENSE.md).
- [Devicon 2.18.0](https://github.com/devicons/devicon/tree/v2.18.0) — sélection de SVG, [licence MIT](public/assets/devicon/LICENSE).
- [UCAD](https://esp.sn/wp-content/uploads/2015/03/logo_ucad_bleu.png) — emblème utilisé par l’ESP.
- [UN-CHK](https://www.unchk.sn/wp-content/uploads/2020/02/Logo_UN-Horizontal-300x71.png) et [Université Alioune Diop](https://www.uadb.edu.sn/images/logo-UADB.png) — logos institutionnels.
- SnT — variantes fournies dans [docs/originals](docs/originals).
- Polices variables latines WOFF2 issues de Fontsource, [Inter 6.0.2](public/assets/fonts/inter-LICENSE.txt) et [Manrope 6.0.0](public/assets/fonts/manrope-LICENSE.txt), sous licence SIL OFL.

Vite publie les images et polices de [src/assets](src/assets) avec des noms versionnés. Les fichiers sources convertis en WebP sont conservés dans [docs/originals](docs/originals).

En production, le service worker met en cache les ressources versionnées à mesure de leur utilisation. Il conserve les fichiers inchangés entre les déploiements et exclut le HTML et les appels Apps Script. Pour vérifier ce comportement en local, utiliser `npm run build` puis `npm run preview` et consulter le stockage du navigateur après plusieurs visites.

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
Le site distingue la confirmation du créneau de la prise en charge des e-mails
par Google. Pour activer les correctifs, mettre à jour tous les fichiers
`.gs` et le manifeste dans Apps Script, puis publier une nouvelle version.
Suivre aussi la [procédure de nettoyage des anciennes clés](apps-script/README.md#contact-form).

## Sécurité du déploiement

Seule l’URL publique HTTPS `/exec` du déploiement Google Apps Script est
attendue dans `VITE_BOOKING_API_URL`. Les valeurs `VITE_*` sont publiques.
La compilation limite les connexions des formulaires à ce déploiement et
au domaine de redirection de Google. Sans URL, les envois sont désactivés.
GitHub Actions bloque la publication si les tests échouent ou si
`npm audit` signale une vulnérabilité élevée ou critique. Vérifier les
versions des actions avant de mettre à jour leurs empreintes Git.

## Déploiement GitHub Pages à la racine

Pour publier le site à `https://babacarthioye.github.io/`, le dépôt qui porte
ce code doit impérativement être nommé `babacarthioye.github.io`. GitHub Pages
publie un dépôt de projet à `https://babacarthioye.github.io/<nom-du-dépôt>/`;
ce préfixe ne peut pas être supprimé depuis Vite ou GitHub Actions.

1. Créer (ou renommer vers) le dépôt `babacarthioye.github.io` sous le compte
   `babacarthioye`.
2. Pousser la branche `main`.
3. Dans **Settings → Pages**, choisir **GitHub Actions** comme source.

La compilation génère un fichier HTML par page et un sitemap adapté au chemin
de publication. Les pages utilisent les mêmes fichiers JavaScript et CSS.
La page de réservation, les anciens chemins et la page introuvable sont exclus
du sitemap. Le contenu des pages est rendu par React dans le navigateur.

Pour vérifier un dépôt de projet en local, lancer
`VITE_BASE_PATH=/portfolio-babacar/ npm run build` puis
`VITE_BASE_PATH=/portfolio-babacar/ npm run preview`. Ouvrir directement
`/portfolio-babacar/research/` et vérifier son titre et ses ressources.
