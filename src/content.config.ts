import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { creerSchemaDemarche } from './lib/schema-demarche';
import { estModeTest, getDomainesAutorises, getOrganismes } from './data/referentiels';

const modeTest = estModeTest();

const DOSSIER_FICHES = 'src/content/demarches';
const DOSSIER_FICTIF = (modeTest && process.env.DEMARCHESCI_FIXTURES_DIR) || 'tests/fixtures/demarches';
const PREFIXE_FICTIF = 'fictif-';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Le slug (URL) est le nom du fichier, sans extension. */
function genererSlug({ entry }: { entry: string }): string {
  const nom = entry.split('/').pop() ?? entry;
  const slug = nom.replace(/\.ya?ml$/, '');
  if (!SLUG.test(slug)) {
    throw new Error(`Nom de fichier invalide « ${entry} » : minuscules, chiffres et tirets uniquement.`);
  }
  const estFixture = entry.startsWith(`${DOSSIER_FICTIF}/`);
  if (estFixture && !slug.startsWith(PREFIXE_FICTIF)) {
    throw new Error(`Fiche de test « ${entry} » : le nom doit commencer par « ${PREFIXE_FICTIF} ».`);
  }
  if (!estFixture && slug.startsWith(PREFIXE_FICTIF)) {
    throw new Error(`Fiche « ${entry} » : le préfixe « ${PREFIXE_FICTIF} » est réservé aux tests.`);
  }
  return slug;
}

const motifs = [`${DOSSIER_FICHES}/**/*.yaml`];
// Les fiches fictives ne sont chargées QU'EN MODE TEST.
if (modeTest) motifs.push(`${DOSSIER_FICTIF}/**/*.yaml`);

export const collections = {
  demarches: defineCollection({
    loader: glob({ pattern: motifs, base: '.', generateId: genererSlug }),
    schema: creerSchemaDemarche({
      modeTest,
      domaines: getDomainesAutorises(),
      organismes: getOrganismes(),
      aujourdHui: new Date().toISOString().slice(0, 10),
    }),
  }),
};
