/**
 * Modèle de données des démarches administratives.
 *
 * Conçu pour correspondre à de futures tables Supabase (`categories`,
 * `demarches`). Les champs camelCase seront mappés vers des colonnes
 * snake_case côté base de données.
 */

export type CategorieId =
  | 'etat-civil'
  | 'identite-voyage'
  | 'education'
  | 'emploi-travail'
  | 'entreprise'
  | 'foncier-logement'
  | 'justice'
  | 'sante-social'
  | 'transport'
  | 'fiscalite';

export interface Categorie {
  id: CategorieId;
  nom: string;
  /** Description thématique générale (aucune information officielle). */
  description: string;
}

/** Source officielle ayant servi à vérifier une information. */
export interface Source {
  titre: string;
  url: string;
  /** Organisme émetteur de la source. */
  organisme: string;
  /** Date de consultation au format ISO (AAAA-MM-JJ). */
  consulteeLe: string;
}

export interface Etape {
  ordre: number;
  titre: string;
  description: string;
}

export interface PieceRequise {
  libelle: string;
  obligatoire: boolean;
  precision?: string;
}

/**
 * Coût d'une démarche. `null` = information non vérifiée :
 * aucun montant ne doit être affiché sans source officielle.
 */
export interface Cout {
  montant: number;
  devise: 'XOF';
  precision?: string;
}

export type StatutPublication = 'brouillon' | 'en-verification' | 'publie';

export interface Demarche {
  slug: string;
  titre: string;
  resume: string;
  categorie: CategorieId;
  /** Administration ou service compétent. */
  organisme: string;
  publicConcerne: string[];
  etapes: Etape[];
  piecesRequises: PieceRequise[];
  cout: Cout | null;
  delaiIndicatif: string | null;
  /** Au moins une source officielle est exigée avant publication. */
  sources: Source[];
  statut: StatutPublication;
  /** Date ISO de la dernière vérification. */
  derniereVerification: string | null;
  motsCles: string[];
}
