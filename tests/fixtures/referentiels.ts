/**
 * Référentiels FICTIFS, réservés aux tests (`npm run build:test`).
 *
 * `example.org` est un domaine réservé à la documentation (RFC 2606) :
 * il ne peut appartenir à aucune administration.
 */
import type { DomaineAutorise } from '../../src/data/sources-autorisees';
import type { Organisme } from '../../src/data/organismes';

export const ORGANISMES_TEST: Organisme[] = [
  { id: 'fictif-organisme-test', nom: '[FICTIF] Organisme de test', sigle: 'TEST' },
];

export const DOMAINES_TEST: DomaineAutorise[] = [
  {
    domaine: 'example.org',
    inclureSousDomaines: false,
    organisme: '[FICTIF] Organisme de test',
    preuve: 'Domaine réservé RFC 2606, utilisé uniquement pour les tests.',
    valideLe: '2026-12-02',
  },
];
