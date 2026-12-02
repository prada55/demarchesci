/**
 * Registre des organismes compétents.
 *
 * VIDE PAR CONCEPTION : un organisme n'est ajouté qu'avec des preuves et
 * après validation explicite du propriétaire du projet. Une fiche publiée
 * doit citer un organisme de ce registre, vérifié depuis moins de 6 mois.
 * Voir docs/registres.md.
 */
import type { Preuve } from './sources-autorisees';

export interface Organisme {
  /** Identifiant stable, en minuscules et tirets. */
  id: string;
  /** Nom officiel complet, tel qu'écrit dans un texte officiel. */
  nom: string;
  sigle?: string;
  /** Au moins une preuve, publiée sur un domaine du registre. */
  preuves: Preuve[];
  /** Date de la dernière vérification complète (AAAA-MM-JJ). */
  verifieLe: string;
  /** Personne ayant validé l'entrée. */
  validePar: string;
}

export const ORGANISMES: Organisme[] = [];
