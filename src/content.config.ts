import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { creerSchemaDemarche } from './lib/schema-demarche';
import { validerRegistres } from './lib/registres';
import { alerter } from './lib/alertes';
import { estModeTest, getDateReference, getDomainesAutorises, getOrganismes } from './data/referentiels';

const modeTest = estModeTest();
const aujourdHui = getDateReference();
const domaines = getDomainesAutorises();
const organismes = getOrganismes();

// 1. Les registres eux-mêmes sont validés à chaque build : toute erreur bloque.
const { erreurs, alertes } = validerRegistres({ domaines, organismes, aujourdHui });
if (erreurs.length > 0) {
  throw new Error(`Registres invalides (src/data/sources-autorisees.ts, src/data/organismes.ts) :\n- ${erreurs.join('\n- ')}`);
}
alertes.forEach(alerter);

// 2. Fiches. Le dossier des fiches fictives n'est fourni qu'en mode test (npm run build:test).
const DOSSIER_FICHES = 'src/content/demarches';
const DOSSIER_FICTIF = modeTest ? process.env.DEMARCHESCI_FIXTURES_DIR : undefined;
if (modeTest && !DOSSIER_FICTIF) {
  throw new Error('Mode test : la variable DEMARCHESCI_FIXTURES_DIR doit désigner le dossier des fiches fictives.');
}
const PREFIXE_FICTIF = 'fictif-';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Le slug (URL) est le nom du fichier, sans extension. */
function genererSlug({ entry }: { entry: string }): string {
  const nom = entry.split('/').pop() ?? entry;
  const slug = nom.replace(/\.ya?ml$/, '');
  if (!SLUG.test(slug)) {
    throw new Error(`Nom de fichier invalide « ${entry} » : minuscules, chiffres et tirets uniquement.`);
  }
  const estFixture = DOSSIER_FICTIF !== undefined && entry.startsWith(`${DOSSIER_FICTIF}/`);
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
if (DOSSIER_FICTIF) motifs.push(`${DOSSIER_FICTIF}/**/*.yaml`);

export const collections = {
  demarches: defineCollection({
    loader: glob({ pattern: motifs, base: '.', generateId: genererSlug }),
    schema: creerSchemaDemarche({ modeTest, domaines, organismes, aujourdHui, alerter }),
  }),
};
