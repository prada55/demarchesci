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
| `npm run preview` | Sert le contenu de `dist/` en local                          |

## Organisation du code

```
.
├── .github/workflows/
│   ├── ci.yml                     # Vérifications + build (ne publie jamais)
│   └── deploy.yml                 # Publication Pages, manuelle, depuis main
├── docs/design.md                 # Règles de design du projet
├── public/                        # Fichiers servis tels quels (favicon…)
├── scripts/lint-ia.mjs            # Détecteur des règles de design
├── src/
│   ├── components/                # Header, Footer, PageHeader, Notice, listes
│   ├── config/site.ts             # Nom du site, textes de base, navigation
│   ├── data/
│   │   ├── types.ts               # Modèle de données (Demarche, Categorie, Source…)
│   │   ├── categories.ts          # Classement thématique provisoire
│   │   └── demarches.ts           # Fiches (vide tant que rien n’est vérifié)
│   ├── layouts/BaseLayout.astro   # Squelette HTML commun, SEO de base
│   ├── lib/
│   │   ├── url.ts                 # withBase() : liens compatibles /demarchesci/
│   │   └── supabase.ts            # Lecture de la config Supabase (aucune connexion)
│   ├── pages/                     # Une route par fichier
│   └── styles/global.css          # Variables de design et styles de base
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

Le modèle est défini dans `src/data/types.ts`. Règles à respecter :

1. Aucune information sans **source officielle** (`sources` contient au moins une entrée, avec URL et date de consultation).
2. Un coût ou un délai non confirmé reste à `null` : il n’est pas affiché.
3. Seules les fiches au statut `publie` qui ont au moins une source apparaissent sur le site (`getDemarchesPubliees()`).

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
