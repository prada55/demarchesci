#!/usr/bin/env node
// Vérifie que le garde-fou DÉTECTE la fiche fictive : lancé sur le build de test
// (qui la contient volontairement), il doit échouer.
import { spawnSync } from 'node:child_process';

const r = spawnSync(process.execPath, ['scripts/verifier-build-production.mjs', 'dist-test'], { encoding: 'utf8' });
if (r.status !== 0 && r.stderr.includes('data-fiche-fictive')) {
  console.log('✓ Le garde-fou bloque bien un build contenant la fiche fictive.');
  process.exit(0);
}
console.error('✗ Le garde-fou n’a PAS détecté la fiche fictive dans dist-test/.');
console.error(r.stdout, r.stderr);
process.exit(1);
