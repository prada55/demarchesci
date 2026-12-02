export const SITE = {
  name: 'DémarchesCI',
  tagline: 'Les démarches administratives en Côte d’Ivoire, étape par étape, avec leurs sources officielles.',
  description:
    'DémarchesCI explique les démarches administratives en Côte d’Ivoire : étapes, pièces à fournir et administration compétente, avec la source officielle de chaque information.',
  locale: 'fr-CI',
  lang: 'fr',
} as const;

export interface NavItem {
  label: string;
  href: string;
}

/** Chemins relatifs à la base du site (voir `withBase`). */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Accueil', href: '/' },
  { label: 'Toutes les démarches', href: '/demarches/' },
  { label: 'Catégories', href: '/categories/' },
  { label: 'À propos', href: '/a-propos/' },
  { label: 'Contact', href: '/contact/' },
];
