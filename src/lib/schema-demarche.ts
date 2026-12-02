/**
 * Schéma de validation des fiches de démarches.
 *
 * Toute fiche qui ne respecte pas ces règles fait ÉCHOUER le build.
 * Règles principales :
 *  - chaque document, étape, frais et délai cite au moins une source de la fiche ;
 *  - frais et délai sont soit « verifie » (valeur + sources + date), soit « non-verifie » ;
 *  - une fiche publiée cite un organisme du registre vérifié depuis moins de 6 mois ;
 *  - chaque source d'une fiche publiée est en https (port standard), sur un hôte
 *    EXACT du registre vérifié depuis moins de 6 mois, et son organisme est le
 *    propriétaire de ce domaine ;
 *  - aucune date dans le futur ;
 *  - une fiche publiée vérifiée il y a plus de 6 mois déclenche une alerte ;
 *  - une fiche fictive est interdite hors mode test.
 */
import { z } from 'astro/zod';
import { CATEGORIE_IDS } from '../data/categories';
import type { DomaineAutorise } from '../data/sources-autorisees';
import type { Organisme } from '../data/organismes';
import {
  analyserUrlSource,
  dateExpiration,
  domainesEnVigueur,
  DUREE_VALIDITE_MOIS,
  estExpire,
  organismesEnVigueur,
} from './registres';

export const MARQUEUR_FICTIF = '[FICTIF';

const identifiant = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'minuscules, chiffres et tirets uniquement');
const dateISO = z.iso.date({ error: 'date attendue au format AAAA-MM-JJ' });
const texte = z.string().trim().min(1);
const referencesSources = z.array(identifiant).min(1, 'au moins une source doit être citée');

const source = z.object({
  id: identifiant,
  titre: texte,
  /** Organisme émetteur de la source (identifiant du registre des organismes). */
  organismeId: identifiant,
  type: z.enum(['site-officiel', 'texte-reglementaire', 'document-officiel']),
  url: z.url(),
  consulteeLe: dateISO,
});

/** Information soit vérifiée (valeur + sources + date), soit explicitement non vérifiée. */
function informationVerifiee<T extends z.ZodType>(valeur: T) {
  return z.discriminatedUnion('statut', [
    z.object({ statut: z.literal('non-verifie') }),
    z.object({
      statut: z.literal('verifie'),
      valeur,
      sources: referencesSources,
      verifieLe: dateISO,
    }),
  ]);
}

const montant = z.object({
  libelle: texte,
  /** Montant en francs CFA. « Gratuit » = 0, et doit aussi être sourcé. */
  montant: z.number().int().nonnegative(),
  devise: z.literal('XOF'),
  conditions: texte.optional(),
});

export interface OptionsSchema {
  modeTest: boolean;
  domaines: DomaineAutorise[];
  organismes: Organisme[];
  /** Date de référence : dates futures et validité de 6 mois (AAAA-MM-JJ). */
  aujourdHui: string;
  /** Émet une alerte non bloquante. */
  alerter: (message: string) => void;
}

export function creerSchemaDemarche(options: OptionsSchema) {
  const domainesValides = domainesEnVigueur(options.domaines, options.aujourdHui);
  const organismesValides = organismesEnVigueur(options.organismes, options.aujourdHui);
  const aReverifier = `vérification de plus de ${DUREE_VALIDITE_MOIS} mois, nouvelle vérification requise`;

  return z
    .object({
      /** Réservé aux tests : une fiche fictive est refusée hors mode test. */
      fictif: z.boolean().default(false),
      titre: texte,
      resume: texte.max(160, '160 caractères maximum (sert de description pour les moteurs de recherche)'),
      description: texte,
      categorie: z.enum(CATEGORIE_IDS),
      organisme: z.object({ id: identifiant, service: texte.optional() }),
      publicConcerne: z.array(texte).default([]),
      documents: z
        .array(
          z.object({
            libelle: texte,
            exigence: z.enum(['obligatoire', 'selon-situation']),
            precision: texte.optional(),
            sources: referencesSources,
          }),
        )
        .default([]),
      etapes: z
        .array(z.object({ titre: texte, description: texte, sources: referencesSources }))
        .min(1, 'au moins une étape'),
      frais: informationVerifiee(z.array(montant).min(1)),
      delai: informationVerifiee(z.object({ texte, conditions: texte.optional() })),
      sources: z.array(source).min(1, 'au moins une source officielle'),
      statut: z.enum(['brouillon', 'en-verification', 'publie']),
      derniereVerification: dateISO,
      motsCles: z.array(texte).default([]),
    })
    .superRefine((d, ctx) => {
      const erreur = (message: string, path: (string | number)[]) => ctx.addIssue({ code: 'custom', message, path });

      // Fiches fictives : jamais hors mode test, et toujours identifiables.
      if (d.fictif && !options.modeTest) {
        erreur('fiche fictive interdite hors mode test (build de production)', ['fictif']);
      }
      if (d.fictif && !d.titre.startsWith(MARQUEUR_FICTIF)) {
        erreur(`le titre d’une fiche fictive doit commencer par « ${MARQUEUR_FICTIF} »`, ['titre']);
      }
      if (!d.fictif && d.titre.includes(MARQUEUR_FICTIF)) {
        erreur('marqueur fictif présent sur une fiche non fictive', ['titre']);
      }

      // Identifiants de sources uniques et références valides.
      const ids = new Set<string>();
      d.sources.forEach((s, i) => {
        if (ids.has(s.id)) erreur(`identifiant de source en double : ${s.id}`, ['sources', i, 'id']);
        ids.add(s.id);
      });
      const verifierRefs = (refs: string[], path: (string | number)[]) =>
        refs.forEach((r, i) => {
          if (!ids.has(r)) erreur(`source inconnue : ${r}`, [...path, i]);
        });
      d.documents.forEach((doc, i) => verifierRefs(doc.sources, ['documents', i, 'sources']));
      d.etapes.forEach((e, i) => verifierRefs(e.sources, ['etapes', i, 'sources']));
      if (d.frais.statut === 'verifie') verifierRefs(d.frais.sources, ['frais', 'sources']);
      if (d.delai.statut === 'verifie') verifierRefs(d.delai.sources, ['delai', 'sources']);

      // Dates : jamais dans le futur ; la dernière vérification couvre toutes les consultations.
      const dates: [string, (string | number)[]][] = [
        [d.derniereVerification, ['derniereVerification']],
        ...d.sources.map((s, i): [string, (string | number)[]] => [s.consulteeLe, ['sources', i, 'consulteeLe']]),
      ];
      if (d.frais.statut === 'verifie') dates.push([d.frais.verifieLe, ['frais', 'verifieLe']]);
      if (d.delai.statut === 'verifie') dates.push([d.delai.verifieLe, ['delai', 'verifieLe']]);
      for (const [date, path] of dates) {
        if (date > options.aujourdHui) erreur(`date dans le futur : ${date}`, path);
        if (date > d.derniereVerification) {
          erreur(`date postérieure à la dernière vérification (${d.derniereVerification})`, path);
        }
      }

      // Exigences supplémentaires pour une fiche publiée.
      if (d.statut === 'publie') {
        // Organisme de la fiche : présent dans le registre et vérifié depuis moins de 6 mois.
        if (!options.organismes.some((o) => o.id === d.organisme.id)) {
          erreur(`organisme absent du registre (src/data/organismes.ts) : ${d.organisme.id}`, ['organisme', 'id']);
        } else if (!organismesValides.some((o) => o.id === d.organisme.id)) {
          erreur(`organisme « ${d.organisme.id} » : ${aReverifier}`, ['organisme', 'id']);
        }

        d.sources.forEach((s, i) => {
          const chemin = ['sources', i];
          const analyse = analyserUrlSource(s.url);
          if (!analyse.ok) {
            erreur(`source non autorisée : ${s.url} (${analyse.raison})`, [...chemin, 'url']);
            return;
          }
          // Hôte EXACT : aucun sous-domaine implicite.
          const domaine = options.domaines.find((x: DomaineAutorise) => x.domaine === analyse.hote);
          if (!domaine) {
            erreur(
              `source non autorisée : ${s.url} (hôte « ${analyse.hote} » absent de src/data/sources-autorisees.ts)`,
              [...chemin, 'url'],
            );
            return;
          }
          if (!domainesValides.includes(domaine)) {
            erreur(`source non autorisée : ${s.url} (domaine « ${domaine.domaine} » : ${aReverifier})`, [...chemin, 'url']);
          }
          if (!options.organismes.some((o) => o.id === s.organismeId)) {
            erreur(`organisme de la source absent du registre : ${s.organismeId}`, [...chemin, 'organismeId']);
          } else if (s.organismeId !== domaine.organismeId) {
            erreur(
              `organisme de la source (${s.organismeId}) différent du propriétaire du domaine « ${domaine.domaine} » (${domaine.organismeId})`,
              [...chemin, 'organismeId'],
            );
          }
        });

        // Validité de 6 mois de la fiche elle-même : alerte (jamais de renouvellement automatique).
        if (estExpire(d.derniereVerification, options.aujourdHui)) {
          options.alerter(
            `Fiche « ${d.titre} » : dernière vérification le ${d.derniereVerification}, ` +
              `expirée depuis le ${dateExpiration(d.derniereVerification)} (${DUREE_VALIDITE_MOIS} mois). Nouvelle vérification requise.`,
          );
        }
      }
    });
}
