/**
 * Validation des registres de confiance (domaines autorisés et organismes)
 * et contrôle des URL de sources.
 *
 * Module autonome (aucun import de valeur) : il est utilisé par le build et
 * testé directement par `npm run test:registres`.
 *
 * Règles (décisions D2, D3 et D4 du propriétaire du projet) :
 *  - D2 : chaque hôte est autorisé individuellement ; aucun sous-domaine,
 *    suffixe ou joker n'est accepté.
 *  - D3 : un domaine n'est validé qu'avec deux preuves : un lien depuis un
 *    portail institutionnel déjà validé ET une page du site lui-même qui
 *    confirme son identité officielle.
 *  - D4 : une vérification est valable 6 mois. Au-delà, une alerte est émise
 *    et l'entrée n'est plus considérée comme vérifiée pour une publication.
 *    Aucune date n'est jamais renouvelée automatiquement.
 */
import type { DomaineAutorise, Preuve } from '../data/sources-autorisees';
import type { Organisme } from '../data/organismes';

export const DUREE_VALIDITE_MOIS = 6;

const IDENTIFIANT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Nom d'hôte strict : minuscules, au moins deux libellés, extension alphabétique ou IDN (xn--). */
const HOTE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/;

const CLES_DOMAINE = new Set([
  'domaine',
  'organismeId',
  'portailInstitutionnel',
  'racineDeConfiance',
  'preuves',
  'verifieLe',
  'validePar',
]);
const CLES_PREUVES_DOMAINE = new Set(['lienDepuisPortail', 'pageIdentite']);
const CLES_ORGANISME = new Set(['id', 'nom', 'sigle', 'preuves', 'verifieLe', 'validePar']);
const CLES_PREUVE = new Set(['url', 'titre', 'consulteeLe']);

/* ------------------------------------------------------------------ */
/* Dates                                                              */
/* ------------------------------------------------------------------ */

/** Vrai si `s` est une date réelle au format AAAA-MM-JJ (2026-02-30 est refusée). */
export function estDateIsoValide(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Ajoute des mois calendaires (fin de mois ramenée au dernier jour : 31/08 + 6 mois = 28/02). */
export function ajouterMois(iso: string, mois: number): string {
  const [a, m, j] = iso.split('-').map(Number) as [number, number, number];
  const cible = new Date(Date.UTC(a, m - 1 + mois, 1));
  const dernierJour = new Date(Date.UTC(cible.getUTCFullYear(), cible.getUTCMonth() + 1, 0)).getUTCDate();
  cible.setUTCDate(Math.min(j, dernierJour));
  return cible.toISOString().slice(0, 10);
}

/** Dernier jour de validité d'une vérification. */
export function dateExpiration(verifieLe: string): string {
  return ajouterMois(verifieLe, DUREE_VALIDITE_MOIS);
}

/** Vrai si la vérification a dépassé six mois à la date `aujourdHui`. */
export function estExpire(verifieLe: string, aujourdHui: string): boolean {
  return aujourdHui > dateExpiration(verifieLe);
}

/* ------------------------------------------------------------------ */
/* URL                                                                */
/* ------------------------------------------------------------------ */

export type AnalyseUrl = { ok: true; hote: string } | { ok: false; raison: string };

/** Contrôle technique d'une URL de source : https, port standard, sans identifiants. */
export function analyserUrlSource(url: string): AnalyseUrl {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { ok: false, raison: 'URL invalide' };
  }
  if (u.protocol !== 'https:') return { ok: false, raison: 'https obligatoire' };
  // `URL` ramène « :443 » à une chaîne vide : tout autre port est refusé.
  if (u.port !== '') return { ok: false, raison: `port non standard (${u.port}) refusé` };
  if (u.username || u.password) return { ok: false, raison: 'identifiants dans l’URL refusés' };
  return { ok: true, hote: u.hostname.toLowerCase() };
}

/** Entrée du registre correspondant EXACTEMENT à l'hôte de l'URL (aucun sous-domaine implicite). */
export function trouverDomaine(url: string, domaines: DomaineAutorise[]): DomaineAutorise | undefined {
  const a = analyserUrlSource(url);
  if (!a.ok) return undefined;
  return domaines.find((d) => d.domaine === a.hote);
}

/** Vrai si l'URL passe le contrôle technique et que son hôte exact figure dans `domaines`. */
export function estUrlAutorisee(url: string, domaines: DomaineAutorise[]): boolean {
  return trouverDomaine(url, domaines) !== undefined;
}

/* ------------------------------------------------------------------ */
/* Chaîne de confiance et validité                                    */
/* ------------------------------------------------------------------ */

function hoteDe(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const a = analyserUrlSource(url);
  return a.ok ? a.hote : undefined;
}

/**
 * Remonte la chaîne « lien depuis un portail » jusqu'à une racine de confiance.
 * Renvoie la liste des entrées traversées, ou `null` si la chaîne est rompue
 * ou circulaire.
 */
export function chaineDeConfiance(d: DomaineAutorise, domaines: DomaineAutorise[]): DomaineAutorise[] | null {
  const chaine: DomaineAutorise[] = [];
  const vus = new Set<string>();
  let courant: DomaineAutorise | undefined = d;
  while (courant) {
    if (vus.has(courant.domaine)) return null;
    vus.add(courant.domaine);
    chaine.push(courant);
    if (courant.racineDeConfiance === true) return chaine;
    const hotePortail = hoteDe(courant.preuves?.lienDepuisPortail?.url);
    courant = domaines.find((x) => x.domaine === hotePortail && x.portailInstitutionnel === true);
  }
  return null;
}

/**
 * Domaines utilisables pour une publication : vérification de moins de six mois
 * pour le domaine ET pour chaque portail de sa chaîne de confiance.
 */
export function domainesEnVigueur(domaines: DomaineAutorise[], aujourdHui: string): DomaineAutorise[] {
  return domaines.filter((d) => {
    const chaine = chaineDeConfiance(d, domaines);
    return chaine !== null && chaine.every((x) => estDateIsoValide(x.verifieLe) && !estExpire(x.verifieLe, aujourdHui));
  });
}

/** Organismes utilisables pour une publication : vérification de moins de six mois. */
export function organismesEnVigueur(organismes: Organisme[], aujourdHui: string): Organisme[] {
  return organismes.filter((o) => estDateIsoValide(o.verifieLe) && !estExpire(o.verifieLe, aujourdHui));
}

/* ------------------------------------------------------------------ */
/* Validation des registres                                           */
/* ------------------------------------------------------------------ */

export interface ResultatValidation {
  /** Erreurs bloquantes : le build échoue. */
  erreurs: string[];
  /** Alertes : vérifications expirées, à refaire. */
  alertes: string[];
}

export interface EntreeValidation {
  domaines: DomaineAutorise[];
  organismes: Organisme[];
  /** Date de référence (AAAA-MM-JJ). */
  aujourdHui: string;
}

export function validerRegistres({ domaines, organismes, aujourdHui }: EntreeValidation): ResultatValidation {
  const erreurs: string[] = [];
  const alertes: string[] = [];
  const hotesEnregistres = new Set(domaines.map((d) => d.domaine));

  const clesInconnues = (objet: object, autorisees: Set<string>, ou: string) => {
    for (const cle of Object.keys(objet)) {
      if (!autorisees.has(cle)) erreurs.push(`${ou} : propriété inconnue « ${cle} »`);
    }
  };

  const verifierDate = (valeur: unknown, ou: string): valeur is string => {
    if (!estDateIsoValide(valeur)) {
      erreurs.push(`${ou} : date invalide « ${String(valeur)} » (format AAAA-MM-JJ attendu)`);
      return false;
    }
    if (valeur > aujourdHui) {
      erreurs.push(`${ou} : date future « ${valeur} »`);
      return false;
    }
    return true;
  };

  const verifierPreuve = (p: Preuve | undefined, ou: string, verifieLe: unknown): string | undefined => {
    if (!p || typeof p !== 'object') {
      erreurs.push(`${ou} : preuve absente`);
      return undefined;
    }
    clesInconnues(p, CLES_PREUVE, ou);
    if (typeof p.titre !== 'string' || p.titre.trim() === '') erreurs.push(`${ou} : titre de la preuve absent`);
    if (verifierDate(p.consulteeLe, `${ou} (consulteeLe)`) && estDateIsoValide(verifieLe) && p.consulteeLe > verifieLe) {
      erreurs.push(`${ou} : preuve consultée après la date de vérification (${p.consulteeLe} > ${verifieLe})`);
    }
    if (typeof p.url !== 'string') {
      erreurs.push(`${ou} : URL de la preuve absente`);
      return undefined;
    }
    const a = analyserUrlSource(p.url);
    if (!a.ok) {
      erreurs.push(`${ou} : URL de preuve refusée (${a.raison}) : ${p.url}`);
      return undefined;
    }
    return a.hote;
  };

  const verifierValidation = (o: { verifieLe?: unknown; validePar?: unknown }, ou: string) => {
    verifierDate(o.verifieLe, `${ou} (verifieLe)`);
    if (typeof o.validePar !== 'string' || o.validePar.trim() === '') {
      erreurs.push(`${ou} : validePar obligatoire (personne ayant validé l’entrée)`);
    }
  };

  /* Organismes ------------------------------------------------------ */
  const idsOrganismes = new Set<string>();
  organismes.forEach((o, i) => {
    const ou = `Organisme n°${i + 1}${typeof o?.id === 'string' ? ` « ${o.id} »` : ''}`;
    if (!o || typeof o !== 'object') {
      erreurs.push(`${ou} : entrée invalide`);
      return;
    }
    clesInconnues(o, CLES_ORGANISME, ou);
    if (typeof o.id !== 'string' || !IDENTIFIANT.test(o.id)) {
      erreurs.push(`${ou} : identifiant invalide (minuscules, chiffres et tirets)`);
    } else if (idsOrganismes.has(o.id)) {
      erreurs.push(`${ou} : identifiant en double`);
    } else {
      idsOrganismes.add(o.id);
    }
    if (typeof o.nom !== 'string' || o.nom.trim() === '') erreurs.push(`${ou} : nom officiel obligatoire`);
    if (o.sigle !== undefined && (typeof o.sigle !== 'string' || o.sigle.trim() === '')) {
      erreurs.push(`${ou} : sigle vide`);
    }
    verifierValidation(o, ou);
    if (!Array.isArray(o.preuves) || o.preuves.length === 0) {
      erreurs.push(`${ou} : au moins une preuve est obligatoire`);
    } else {
      o.preuves.forEach((p, j) => {
        const hote = verifierPreuve(p, `${ou}, preuve n°${j + 1}`, o.verifieLe);
        if (hote && !hotesEnregistres.has(hote)) {
          erreurs.push(`${ou}, preuve n°${j + 1} : la preuve doit être publiée sur un domaine enregistré (${hote})`);
        }
      });
    }
    if (estDateIsoValide(o.verifieLe) && o.verifieLe <= aujourdHui && estExpire(o.verifieLe, aujourdHui)) {
      alertes.push(
        `Vérification expirée : organisme « ${o.id} » vérifié le ${o.verifieLe} (validité ${DUREE_VALIDITE_MOIS} mois, ` +
          `expirée depuis le ${dateExpiration(o.verifieLe)}). Nouvelle vérification requise : il ne peut plus servir à une publication.`,
      );
    }
  });

  /* Domaines -------------------------------------------------------- */
  const hotesVus = new Set<string>();
  domaines.forEach((d, i) => {
    const ou = `Domaine n°${i + 1}${typeof d?.domaine === 'string' ? ` « ${d.domaine} »` : ''}`;
    if (!d || typeof d !== 'object') {
      erreurs.push(`${ou} : entrée invalide`);
      return;
    }
    clesInconnues(d, CLES_DOMAINE, ou);

    // Format strict de l'hôte.
    if (typeof d.domaine !== 'string') {
      erreurs.push(`${ou} : domaine absent`);
      return;
    }
    if (d.domaine !== d.domaine.toLowerCase()) {
      erreurs.push(`${ou} : minuscules obligatoires`);
    } else if (!HOTE.test(d.domaine)) {
      erreurs.push(
        `${ou} : format invalide (nom d’hôte seul, sans protocole, chemin, port, joker, point final ni adresse IP)`,
      );
    }
    if (hotesVus.has(d.domaine)) erreurs.push(`${ou} : domaine en double`);
    hotesVus.add(d.domaine);

    // Organisme propriétaire.
    if (typeof d.organismeId !== 'string' || !idsOrganismes.has(d.organismeId)) {
      erreurs.push(`${ou} : organisme inexistant dans le registre (${String(d.organismeId)})`);
    }
    if (typeof d.portailInstitutionnel !== 'boolean') erreurs.push(`${ou} : portailInstitutionnel doit valoir true ou false`);
    if (d.racineDeConfiance !== undefined && d.racineDeConfiance !== true) {
      erreurs.push(`${ou} : racineDeConfiance ne peut valoir que true (ou être absent)`);
    }
    if (d.racineDeConfiance === true && d.portailInstitutionnel !== true) {
      erreurs.push(`${ou} : une racine de confiance doit être un portail institutionnel`);
    }
    verifierValidation(d, ou);

    // Preuves (D3).
    if (!d.preuves || typeof d.preuves !== 'object') {
      erreurs.push(`${ou} : preuves obligatoires`);
    } else {
      clesInconnues(d.preuves, CLES_PREUVES_DOMAINE, `${ou}, preuves`);
      const hoteIdentite = verifierPreuve(d.preuves.pageIdentite, `${ou}, page d’identité`, d.verifieLe);
      if (hoteIdentite && hoteIdentite !== d.domaine) {
        erreurs.push(`${ou}, page d’identité : doit être publiée sur le domaine lui-même (trouvé : ${hoteIdentite})`);
      }
      if (d.racineDeConfiance !== true || d.preuves.lienDepuisPortail !== undefined) {
        const hotePortail = verifierPreuve(d.preuves.lienDepuisPortail, `${ou}, lien depuis un portail`, d.verifieLe);
        if (hotePortail) {
          const portail = domaines.find((x) => x.domaine === hotePortail);
          if (hotePortail === d.domaine) {
            erreurs.push(`${ou}, lien depuis un portail : doit provenir d’un autre domaine`);
          } else if (!portail || portail.portailInstitutionnel !== true) {
            erreurs.push(
              `${ou}, lien depuis un portail : ${hotePortail} n’est pas un portail institutionnel validé du registre`,
            );
          }
        }
      }
    }

    if (estDateIsoValide(d.verifieLe) && d.verifieLe <= aujourdHui && estExpire(d.verifieLe, aujourdHui)) {
      alertes.push(
        `Vérification expirée : domaine « ${d.domaine} » vérifié le ${d.verifieLe} (validité ${DUREE_VALIDITE_MOIS} mois, ` +
          `expirée depuis le ${dateExpiration(d.verifieLe)}). Nouvelle vérification requise : il ne peut plus servir à une publication.`,
      );
    }
  });

  // Chaîne de confiance : chaque domaine doit remonter à une racine, sans boucle.
  for (const d of domaines) {
    if (typeof d?.domaine === 'string' && d.preuves && chaineDeConfiance(d, domaines) === null) {
      erreurs.push(`Domaine « ${d.domaine} » : chaîne de confiance rompue ou circulaire (aucune racine de confiance atteinte)`);
    }
  }

  return { erreurs, alertes };
}
