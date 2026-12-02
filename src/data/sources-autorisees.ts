/**
 * Registre des domaines officiels autorisés comme sources des fiches.
 *
 * VIDE PAR CONCEPTION : une entrée n'est ajoutée qu'après validation
 * explicite du propriétaire du projet. Tant que le registre est vide,
 * aucune fiche ne peut être publiée (le build échoue).
 *
 * Règles (vérifiées à chaque build par `src/lib/registres.ts`) — voir docs/registres.md :
 *  - un hôte exact par entrée (minuscules) : aucun sous-domaine ni joker ;
 *  - deux preuves (D3) : lien depuis un portail institutionnel déjà validé
 *    ET page du site lui-même confirmant son identité officielle ;
 *  - organisme propriétaire désigné par son identifiant (src/data/organismes.ts) ;
 *  - vérification valable 6 mois (D4), jamais renouvelée automatiquement.
 */

/** Preuve documentaire consultée lors d'une vérification. */
export interface Preuve {
  /** URL https, port standard. */
  url: string;
  titre: string;
  /** Date de consultation (AAAA-MM-JJ). */
  consulteeLe: string;
}

export interface DomaineAutorise {
  /** Nom d'hôte exact, en minuscules (ex. : « www.exemple.ci »). Le domaine sans « www » est une entrée distincte. */
  domaine: string;
  /** Identifiant de l'organisme propriétaire (src/data/organismes.ts). */
  organismeId: string;
  /** Vrai si ce site est un portail institutionnel pouvant servir de preuve pour d'autres domaines. */
  portailInstitutionnel: boolean;
  /**
   * Racine de la chaîne de confiance : dispense de la preuve « lien depuis un portail ».
   * À N'ACTIVER QUE sur décision explicite du propriétaire du projet.
   */
  racineDeConfiance?: true;
  preuves: {
    /** Page d'un portail institutionnel déjà validé qui renvoie vers ce domaine (absente pour une racine). */
    lienDepuisPortail?: Preuve;
    /** Page du site lui-même confirmant son identité officielle. */
    pageIdentite: Preuve;
  };
  /** Date de la dernière vérification complète (AAAA-MM-JJ). */
  verifieLe: string;
  /** Personne ayant validé l'entrée. */
  validePar: string;
}

export const DOMAINES_AUTORISES: DomaineAutorise[] = [];
