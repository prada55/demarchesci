#!/usr/bin/env node
// Build de TEST : charge les fiches fictives de tests/fixtures/ et écrit dans dist-test/.
// Ne jamais publier dist-test/.
import { spawnSync } from 'node:child_process';

const r = spawnSync('npx', ['--no-install', 'astro', 'build', '--outDir', 'dist-test'], {
  stdio: 'inherit',
  env: { ...process.env, DEMARCHESCI_FIXTURES: '1' },
  shell: process.platform === 'win32',
});
process.exit(r.status ?? 1);
