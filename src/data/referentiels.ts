/**
 * Accès aux registres selon le mode de build.
 *
 * - Production (par défaut) : uniquement les registres réels de src/data/.
 *   Les variables d'environnement de test sont ignorées.
 * - Mode test (`npm run build:test`, qui définit DEMARCHESCI_FIXTURES=1) :
 *   ajoute des registres FICTIFS lus dans le fichier JSON désigné par
 *   DEMARCHESCI_REFERENTIELS_TEST. Le code de production n'importe aucune
 *   donnée de test : le fichier n'est lu qu'à l'exécution, en mode test.
 */
import { readFileSync } from 'node:fs';
import { DOMAINES_AUTORISES, type DomaineAutorise } from './sources-autorisees';
import { ORGANISMES, type Organisme } from './organismes';
import { estDateIsoValide } from '../lib/registres';

export function estModeTest(): boolean {
  return process.env.DEMARCHESCI_FIXTURES === '1';
}

interface RegistresTest {
  domaines: DomaineAutorise[];
  organismes: Organisme[];
}

let registresTest: RegistresTest | undefined;

function getRegistresTest(): RegistresTest {
  if (!estModeTest()) return { domaines: [], organismes: [] };
  if (!registresTest) {
    const chemin = process.env.DEMARCHESCI_REFERENTIELS_TEST;
    if (!chemin) throw new Error('Mode test : la variable DEMARCHESCI_REFERENTIELS_TEST doit désigner les registres fictifs.');
    const donnees = JSON.parse(readFileSync(chemin, 'utf8')) as Partial<RegistresTest>;
    registresTest = { domaines: donnees.domaines ?? [], organismes: donnees.organismes ?? [] };
  }
  return registresTest;
}

export function getDomainesAutorises(): DomaineAutorise[] {
  return [...DOMAINES_AUTORISES, ...getRegistresTest().domaines];
}

export function getOrganismes(): Organisme[] {
  return [...ORGANISMES, ...getRegistresTest().organismes];
}

export function getOrganisme(id: string): Organisme | undefined {
  return getOrganismes().find((o) => o.id === id);
}

/**
 * Date de référence des contrôles (dates futures, validité de 6 mois).
 * En production : la date du jour (UTC). En mode test uniquement, elle peut
 * être fixée par DEMARCHESCI_DATE_REFERENCE pour des tests reproductibles.
 */
export function getDateReference(): string {
  const forcee = process.env.DEMARCHESCI_DATE_REFERENCE;
  if (estModeTest() && forcee) {
    if (!estDateIsoValide(forcee)) throw new Error(`DEMARCHESCI_DATE_REFERENCE invalide : ${forcee}`);
    return forcee;
  }
  return new Date().toISOString().slice(0, 10);
}
