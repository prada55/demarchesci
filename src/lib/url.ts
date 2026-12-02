/**
 * Préfixe un chemin interne avec la base du site (`/demarchesci/`).
 * À utiliser pour tous les liens et ressources internes.
 */
export function withBase(path: string = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

/** Indique si `href` (déjà préfixé) correspond à la page courante. */
export function isActive(currentPath: string, href: string): boolean {
  const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);
  const current = norm(currentPath);
  const target = norm(href);
  if (target === norm(withBase('/'))) return current === target;
  return current.startsWith(target);
}
