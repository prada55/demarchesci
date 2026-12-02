#!/usr/bin/env node
// Build de TEST : charge les fiches et registres FICTIFS de tests/fixtures/ et écrit dans dist-test/.
// Ne jamais publier dist-test/.
import { spawnSync } from 'node:child_process';

export const ENV_TEST = {
  DEMARCHESCI_FIXTURES: '1',
  DEMARCHESCI_FIXTURES_DIR: 'tests/fixtures/demarches',
  DEMARCHESCI_REFERENTIELS_TEST: 'tests/fixtures/referentiels.json',
  // Date fixe : les tests ne dépendent pas du jour d'exécution (validité de 6 mois).
  DEMARCHESCI_DATE_REFERENCE: '2026-02-01',
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = spawnSync('npx', ['--no-install', 'astro', 'build', '--outDir', 'dist-test'], {
    stdio: 'inherit',
    env: { ...process.env, ...ENV_TEST },
    shell: process.platform === 'win32',
  });
  process.exit(r.status ?? 1);
}
