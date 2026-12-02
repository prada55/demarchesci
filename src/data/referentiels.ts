/**
 * Accès aux référentiels selon le mode de build.
 *
 * - Production (par défaut) : uniquement les référentiels réels.
 * - Mode test (`DEMARCHESCI_FIXTURES=1`, via `npm run build:test`) : ajoute
 *   les référentiels FICTIFS de `tests/fixtures/`. Ce mode n'est jamais
 *   utilisé pour la publication.
 */
import { DOMAINES_AUTORISES, type DomaineAutorise } from './sources-autorisees';
import { ORGANISMES, type Organisme } from './organismes';
import { DOMAINES_TEST, ORGANISMES_TEST } from '../../tests/fixtures/referentiels';

export function estModeTest(): boolean {
  return process.env.DEMARCHESCI_FIXTURES === '1';
}

export function getDomainesAutorises(): DomaineAutorise[] {
  return estModeTest() ? [...DOMAINES_AUTORISES, ...DOMAINES_TEST] : DOMAINES_AUTORISES;
}

export function getOrganismes(): Organisme[] {
  return estModeTest() ? [...ORGANISMES, ...ORGANISMES_TEST] : ORGANISMES;
}

export function getOrganisme(id: string): Organisme | undefined {
  return getOrganismes().find((o) => o.id === id);
}
