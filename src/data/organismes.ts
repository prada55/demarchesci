/**
 * Référentiel des organismes compétents.
 *
 * VIDE PAR CONCEPTION : chaque organisme est ajouté avec des informations
 * vérifiées. Une fiche publiée doit citer un organisme de ce référentiel.
 */
export interface Organisme {
  /** Identifiant stable, en minuscules et tirets. */
  id: string;
  /** Nom officiel complet. */
  nom: string;
  sigle?: string;
}

export const ORGANISMES: Organisme[] = [];
