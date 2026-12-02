/**
 * Types du projet.
 *
 * Les types des fiches sont DÉDUITS du schéma de validation
 * (`src/lib/schema-demarche.ts`) : il n'existe qu'une seule définition.
 */
import type { CollectionEntry } from 'astro:content';
import type { CATEGORIE_IDS } from './categories';

export type CategorieId = (typeof CATEGORIE_IDS)[number];

export interface Categorie {
  id: CategorieId;
  nom: string;
  /** Description thématique générale (aucune information officielle). */
  description: string;
}

/** Une fiche telle que chargée par la collection Astro. */
export type FicheDemarche = CollectionEntry<'demarches'>;
export type Demarche = FicheDemarche['data'];
export type SourceOfficielle = Demarche['sources'][number];
export type DocumentRequis = Demarche['documents'][number];
export type Etape = Demarche['etapes'][number];
export type Frais = Demarche['frais'];
export type Delai = Demarche['delai'];
export type StatutPublication = Demarche['statut'];
