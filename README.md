# DémarchesCI

Site d’information sur les démarches administratives en Côte d’Ivoire : administration compétente, pièces à fournir et étapes à suivre, avec la source officielle et la date de vérification de chaque information.

> **État : phase 1, initialisation technique.** La structure du site est en place. Aucune fiche de démarche n’est encore publiée.

- Site (après activation de GitHub Pages) : https://prada55.github.io/demarchesci/
- Stack : [Astro](https://astro.build) 7, TypeScript (mode strict), CSS sans framework
- Hébergement : GitHub Pages, publié par GitHub Actions
- Données : fichiers TypeScript locaux pour l’instant, migration vers Supabase prévue

## Prérequis

- Node.js 22.23.4 ou plus récent (voir `.nvmrc`)
- npm 10 ou plus récent

## Démarrage

```bash
npm install
npm run dev        # http://localhost:4321/demarchesci/
```

| Commande          | Rôle                                                         |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Serveur de développement                                     |
| `npm run check`   | Vérification TypeScript et Astro                             |
| `npm run lint:ia` | Vérifie les règles de design (voir `docs/design.md`)         |
| `npm run build`   | Génère le site statique dans `dist/`                         |
| `npm run verify:prod` | Garde-fou : échoue si un contenu de test est dans `dist/` |
| `npm test`        | Tests des registres, du schéma, du rendu, du garde-fou et du découplage |
| `npm run build:test` | Build de test avec la fiche fictive, dans `dist-test/`    |
| `npm run preview` | Sert le contenu de `dist/` en local                          |

## Organisation du code

```
.
├── .github/workflows/
│   ├── ci.yml                     # Vérifications + build (ne publie jamais)
│   └── deploy.yml                 # Publication Pages, manuelle, depuis main
├── docs/
│   ├── design.md                  # Règles de design du projet
│   ├── contenu.md                 # Rédiger et vérifier une fiche
│   ├── registres.md               # Registres de confiance (domaines, organismes)
│   ├── referentiel-candidats.md   # Dossier des preuves des candidats (non validés)
│   └── modele-fiche.yaml          # Modèle de fiche (champs vides)
├── public/                        # Fichiers servis tels quels (favicon…)
├── scripts/
│   ├── lint-ia.mjs                # Détecteur des règles de design
│   ├── build-test.mjs             # Build de test (fiches fictives)
│   ├── verifier-build-production.mjs  # Garde-fou de production
│   └── tests/                     # Tests du schéma, du rendu et du garde-fou
├── src/
│   ├── components/                # Header, Footer, PageHeader, Notice, listes
│   │   └── fiche/                 # Composants de la page d'une fiche
│   ├── content/demarches/         # Une fiche par fichier <slug>.yaml
│   ├── content.config.ts          # Collection « demarches »
│   ├── config/site.ts             # Nom du site, textes de base, navigation
│   ├── data/
│   │   ├── types.ts               # Types (déduits du schéma)
│   │   ├── categories.ts          # Classement thématique provisoire
│   │   ├── demarches.ts           # Accès aux fiches publiées
│   │   ├── organismes.ts          # Registre des organismes (vide)
│   │   ├── sources-autorisees.ts  # Registre des domaines autorisés (vide)
│   │   └── referentiels.ts        # Accès aux registres (production / test)
│   ├── layouts/BaseLayout.astro   # Squelette HTML commun, SEO de base
│   ├── lib/
│   │   ├── schema-demarche.ts     # Schéma de validation des fiches
│   │   ├── registres.ts           # Validation des registres, URL, validité de 6 mois
│   │   ├── alertes.ts             # Alertes non bloquantes (console, annotations CI)
│   │   ├── format.ts              # Dates et montants en français
│   │   ├── url.ts                 # withBase() : liens compatibles /demarchesci/
│   │   └── supabase.ts            # Lecture de la config Supabase (aucune connexion)
│   ├── pages/                     # Une route par fichier
│   └── styles/global.css          # Variables de design et styles de base
├── tests/fixtures/                # Fiche et registres FICTIFS (tests uniquement, jamais importés par src/)
├── astro.config.mjs               # site + base « /demarchesci »
└── .env.example                   # Modèle des variables d’environnement
```

### Liens internes

Le site est servi sous `/demarchesci/`. Tout lien interne doit passer par `withBase()` :

```astro
---
import { withBase } from '../lib/url';
---
<a href={withBase('/demarches/')}>Toutes les démarches</a>
```

## Ajouter une démarche

Une fiche = un fichier `src/content/demarches/<slug>.yaml`, publié à l’adresse `/demarchesci/demarches/<slug>/`.

1. Copier `docs/modele-fiche.yaml` et suivre `docs/contenu.md`.
2. Le schéma (`src/lib/schema-demarche.ts`) fait échouer le build dans les cas suivants :
   - une information n’est pas sourcée ;
   - une source n’est pas sur un hôte exact du registre, ou utilise un port non standard ;
   - l’organisme d’une source n’est pas le propriétaire du domaine ;
   - un domaine ou un organisme a dépassé 6 mois de validité ;
   - un frais ou un délai est affiché sans vérification.
   Les registres eux-mêmes sont validés à chaque build : voir [`docs/registres.md`](docs/registres.md).
3. Seules les fiches au statut `publie` génèrent une page.

### Fiche fictive de test

`tests/fixtures/demarches/fictif-exemple-test.yaml` est **fictive** et sert uniquement aux tests :

- elle n’est chargée que par `npm run build:test` (dossier `dist-test/`, jamais publié) ;
- le schéma la refuse hors mode test ;
- `npm run verify:prod` fait échouer tout build qui en contiendrait une trace (lancé en CI et avant chaque publication).

## Sitemap et robots.txt

- `sitemap.xml` est généré au build (`src/pages/sitemap.xml.ts`) : pages fixes et fiches publiées, sans la 404 ni les fiches fictives. Adresse : `https://prada55.github.io/demarchesci/sitemap.xml`.
- **`robots.txt` n’est pas créé** : les robots ne lisent ce fichier qu’à la racine du domaine (`https://prada55.github.io/robots.txt`), que ce dépôt ne contrôle pas. Un fichier sous `/demarchesci/` serait ignoré. Il pourra être ajouté avec un nom de domaine dédié. En attendant, le sitemap peut être déclaré directement dans les outils des moteurs de recherche.

## Variables d’environnement

Copier `.env.example` en `.env` (le fichier `.env` est ignoré par Git).

| Variable                   | Usage                                        |
| -------------------------- | -------------------------------------------- |
| `PUBLIC_SUPABASE_URL`      | URL du projet Supabase (intégration future)  |
| `PUBLIC_SUPABASE_ANON_KEY` | Clé publique « anon » (intégration future)   |

Supabase n’est **pas** connecté pour le moment. Ne jamais placer la clé `service_role` ni aucun secret dans le code ou dans une variable `PUBLIC_`.

## Déploiement

Deux workflows séparés :

- `.github/workflows/ci.yml` : à chaque push sur `main` ou `claude/**` et à chaque pull request vers `main`, il lance les vérifications et le build. Il **ne publie jamais**.
- `.github/workflows/deploy.yml` : publication sur GitHub Pages, **uniquement par lancement manuel** (onglet *Actions → Publication GitHub Pages → Run workflow*) et **uniquement depuis `main`**. Une publication en cours n’est jamais annulée.

Pour activer la publication, une seule fois : *Settings → Pages → Build and deployment → Source : GitHub Actions*.

## Design

Les règles visuelles et rédactionnelles sont décrites dans [`docs/design.md`](docs/design.md) et vérifiées automatiquement par `npm run lint:ia` (aussi exécuté en CI).
