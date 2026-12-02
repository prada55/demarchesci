/**
 * Schéma de validation des fiches de démarches.
 *
 * Toute fiche qui ne respecte pas ces règles fait ÉCHOUER le build.
 * Règles principales :
 *  - chaque document, étape, frais et délai cite au moins une source de la fiche ;
 *  - frais et délai sont soit « verifie » (valeur + sources + date), soit « non-verifie » ;
 *  - une fiche publiée cite un organisme du référentiel et uniquement des
 *    sources https appartenant à un domaine autorisé ;
 *  - aucune date dans le futur ;
 *  - une fiche fictive est interdite hors mode test.
 */
import { z } from 'astro/zod';
import { CATEGORIE_IDS } from '../data/categories';
import { estUrlAutorisee, type DomaineAutorise } from '../data/sources-autorisees';
import type { Organisme } from '../data/organismes';

export const MARQUEUR_FICTIF = '[FICTIF';

const identifiant = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'minuscules, chiffres et tirets uniquement');
const dateISO = z.iso.date({ error: 'date attendue au format AAAA-MM-JJ' });
const texte = z.string().trim().min(1);
const referencesSources = z.array(identifiant).min(1, 'au moins une source doit être citée');

const source = z.object({
  id: identifiant,
  titre: texte,
  organisme: texte,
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
  /** Date de référence pour refuser les dates futures (AAAA-MM-JJ). */
  aujourdHui: string;
}

export function creerSchemaDemarche(options: OptionsSchema) {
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
        if (!options.organismes.some((o) => o.id === d.organisme.id)) {
          erreur(`organisme absent du référentiel (src/data/organismes.ts) : ${d.organisme.id}`, ['organisme', 'id']);
        }
        d.sources.forEach((s, i) => {
          if (!estUrlAutorisee(s.url, options.domaines)) {
            erreur(
              `source non autorisée : ${s.url} (https et domaine validé dans src/data/sources-autorisees.ts requis)`,
              ['sources', i, 'url'],
            );
          }
        });
      }
    });
}
