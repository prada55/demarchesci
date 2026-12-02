import { getCollection } from 'astro:content';
import type { CategorieId, FicheDemarche } from './types';

/**
 * Accès aux fiches de démarches (collection `demarches`).
 *
 * Seules les fiches au statut « publie » sont exposées au site : les
 * brouillons et fiches en vérification ne génèrent aucune page.
 * À terme, le chargeur de la collection pourra lire Supabase sans
 * changer ces fonctions.
 */
export async function getDemarchesPubliees(): Promise<FicheDemarche[]> {
  const fiches = await getCollection('demarches', ({ data }) => data.statut === 'publie');
  return fiches.sort((a, b) => a.data.titre.localeCompare(b.data.titre, 'fr'));
}

export async function getDemarchesParCategorie(id: CategorieId): Promise<FicheDemarche[]> {
  return (await getDemarchesPubliees()).filter((f) => f.data.categorie === id);
}

/** Nombre de fiches publiées par catégorie. */
export async function compterParCategorie(): Promise<Partial<Record<CategorieId, number>>> {
  const comptes: Partial<Record<CategorieId, number>> = {};
  for (const f of await getDemarchesPubliees()) {
    comptes[f.data.categorie] = (comptes[f.data.categorie] ?? 0) + 1;
  }
  return comptes;
}
