/**
 * Domaines officiels autorisés comme sources des fiches.
 *
 * VIDE PAR CONCEPTION : un domaine n'est ajouté qu'après validation
 * explicite du responsable éditorial, avec la preuve qu'il appartient
 * à l'organisme. Tant que la liste est vide, aucune fiche ne peut être
 * publiée (le build échoue).
 */
export interface DomaineAutorise {
  /** Nom d'hôte exact, en minuscules (ex. : « exemple.ci »). */
  domaine: string;
  /** Autorise aussi les sous-domaines (`*.domaine`). */
  inclureSousDomaines: boolean;
  /** Organisme propriétaire du domaine. */
  organisme: string;
  /** Preuve de propriété retenue lors de la validation. */
  preuve: string;
  /** Date de validation (AAAA-MM-JJ). */
  valideLe: string;
}

export const DOMAINES_AUTORISES: DomaineAutorise[] = [];

/** Indique si l'URL est en https et appartient à un domaine autorisé. */
export function estUrlAutorisee(url: string, domaines: DomaineAutorise[]): boolean {
  let hote: string;
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return false;
    hote = u.hostname.toLowerCase();
  } catch {
    return false;
  }
  return domaines.some(
    (d) => hote === d.domaine || (d.inclureSousDomaines && hote.endsWith(`.${d.domaine}`)),
  );
}
