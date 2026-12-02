import type { CategorieId, Demarche } from './types';

/**
 * Liste des démarches.
 *
 * VOLONTAIREMENT VIDE : aucune démarche n'est publiée tant que son contenu
 * (étapes, pièces, coûts, délais) n'a pas été vérifié auprès d'une source
 * officielle. À terme, ces données proviendront de Supabase.
 */
export const DEMARCHES: Demarche[] = [];

/** Démarches publiables : statut « publie » et au moins une source. */
export function getDemarchesPubliees(): Demarche[] {
  return DEMARCHES.filter((d) => d.statut === 'publie' && d.sources.length > 0);
}

export function getDemarchesParCategorie(id: CategorieId): Demarche[] {
  return getDemarchesPubliees().filter((d) => d.categorie === id);
}
