#!/usr/bin/env node
// Démontre que les données de test ne contaminent pas la production.
//  1. Analyse statique : aucun code de src/ ne référence le dossier tests/.
//  2. Build de production lancé APRÈS le build de test, avec les variables de test
//     présentes mais le mode test désactivé : la sortie ne contient aucune donnée de test.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ENV_TEST } from '../build-test.mjs';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  console.log(`${ok ? '✓' : '✗'} ${nom}${!ok && detail ? `\n   ${detail}` : ''}`);
  if (!ok) echecs++;
};

/* 1. Analyse statique --------------------------------------------------------- */
const fichiers = [];
const parcourir = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (/\.(ts|astro|mjs|js)$/.test(n)) fichiers.push(p);
  }
};
parcourir('src');
const references = [];
for (const f of fichiers) {
  readFileSync(f, 'utf8').split('\n').forEach((ligne, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(ligne)) return; // commentaires
    if (/tests\//.test(ligne) || /fixtures/.test(ligne)) references.push(`${f}:${i + 1}  ${ligne.trim()}`);
  });
}
verifier(`aucune référence à tests/ dans le code de src/ (${fichiers.length} fichiers analysés)`, references.length === 0, references.join('\n   '));

/* 2. Build de production après le build de test -------------------------------- */
verifier('le build de test a bien été produit au préalable (dist-test/)', existsSync('dist-test/demarches/fictif-exemple-test/index.html'));

const SORTIE = '.tmp-tests/dist-production';
rmSync(SORTIE, { recursive: true, force: true });
// Variables de test présentes, mais DEMARCHESCI_FIXTURES absent : elles doivent être ignorées.
const env = { ...process.env, ...ENV_TEST };
delete env.DEMARCHESCI_FIXTURES;
const build = spawnSync('npx', ['--no-install', 'astro', 'build', '--outDir', SORTIE], {
  env,
  encoding: 'utf8',
  shell: process.platform === 'win32',
});
verifier('build de production (variables de test ignorées) : réussi', build.status === 0, `${build.stdout}\n${build.stderr}`.slice(-1500));
if (build.status === 0) {
  const garde = spawnSync(process.execPath, ['scripts/verifier-build-production.mjs', SORTIE], { encoding: 'utf8' });
  verifier('garde-fou sur ce build de production : aucun contenu de test', garde.status === 0, garde.stderr);
  verifier('aucune page de fiche fictive', !existsSync(join(SORTIE, 'demarches', 'fictif-exemple-test')));
  const sitemap = readFileSync(join(SORTIE, 'sitemap.xml'), 'utf8');
  verifier('sitemap sans URL de test', !sitemap.includes('fictif') && !sitemap.includes('example.org'));
}
rmSync('.tmp-tests', { recursive: true, force: true });

console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\n✓ Données de test isolées de la production.');
process.exit(echecs ? 1 : 0);
