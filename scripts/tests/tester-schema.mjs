#!/usr/bin/env node
// Vérifie que le schéma REFUSE les fiches non conformes.
// Chaque cas part d'une fiche fictive valide, applique UNE erreur, lance `astro sync`
// et exige un échec contenant le message attendu.
// Les fichiers YAML sont écrits en JSON (le JSON est du YAML valide).
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TMP = '.tmp-tests/fiches';
const FICHIER_PROD_TEMP = 'src/content/demarches/zz-test-temporaire.yaml';

const base = () => ({
  fictif: true,
  titre: '[FICTIF – TEST] Cas de test du schéma',
  resume: 'Fiche fictive de test du schéma.',
  description: 'Fiche fictive.',
  categorie: 'etat-civil',
  organisme: { id: 'fictif-organisme-test' },
  documents: [{ libelle: '[FICTIF] Document', exigence: 'obligatoire', sources: ['fictif-a'] }],
  etapes: [{ titre: '[FICTIF] Étape', description: '[FICTIF] Description.', sources: ['fictif-a'] }],
  frais: { statut: 'verifie', valeur: [{ libelle: '[FICTIF] Montant', montant: 0, devise: 'XOF' }], sources: ['fictif-a'], verifieLe: '2026-01-10' },
  delai: { statut: 'non-verifie' },
  sources: [{ id: 'fictif-a', titre: '[FICTIF] Source', organisme: '[FICTIF] Organisme', type: 'site-officiel', url: 'https://example.org/a', consulteeLe: '2026-01-10' }],
  statut: 'publie',
  derniereVerification: '2026-01-10',
});

// [nom, fichier, transformation, message attendu, mode test ?]
const CAS = [
  ['référence valide (témoin, doit réussir)', 'fictif-temoin.yaml', (f) => f, null, true],
  ['document sans source', 'fictif-cas.yaml', (f) => { f.documents[0].sources = []; return f; }, 'au moins une source doit être citée', true],
  ['étape citant une source inconnue', 'fictif-cas.yaml', (f) => { f.etapes[0].sources = ['inexistante']; return f; }, 'source inconnue : inexistante', true],
  ['frais vérifiés sans source', 'fictif-cas.yaml', (f) => { f.frais.sources = []; return f; }, 'au moins une source doit être citée', true],
  ['frais vérifiés sans montant', 'fictif-cas.yaml', (f) => { f.frais.valeur = []; return f; }, 'frais', true],
  ['statut de frais inconnu', 'fictif-cas.yaml', (f) => { f.frais = { statut: 'estime', valeur: [] }; return f; }, 'frais', true],
  ['montant négatif', 'fictif-cas.yaml', (f) => { f.frais.valeur[0].montant = -5; return f; }, 'montant', true],
  ['date dans le futur', 'fictif-cas.yaml', (f) => { f.sources[0].consulteeLe = '2999-01-01'; return f; }, 'date dans le futur', true],
  ['consultation après la dernière vérification', 'fictif-cas.yaml', (f) => { f.sources[0].consulteeLe = '2026-02-01'; return f; }, 'postérieure à la dernière vérification', true],
  ['source publiée hors domaine autorisé', 'fictif-cas.yaml', (f) => { f.sources[0].url = 'https://domaine-non-valide.test/page'; return f; }, 'source non autorisée', true],
  ['source publiée en http', 'fictif-cas.yaml', (f) => { f.sources[0].url = 'http://example.org/a'; return f; }, 'source non autorisée', true],
  ['organisme absent du référentiel', 'fictif-cas.yaml', (f) => { f.organisme.id = 'organisme-inconnu'; return f; }, 'organisme absent du référentiel', true],
  ['identifiants de source en double', 'fictif-cas.yaml', (f) => { f.sources.push({ ...f.sources[0] }); return f; }, 'identifiant de source en double', true],
  ['résumé trop long', 'fictif-cas.yaml', (f) => { f.resume = 'x'.repeat(161); return f; }, '160 caractères maximum', true],
  ['catégorie inconnue', 'fictif-cas.yaml', (f) => { f.categorie = 'inconnue'; return f; }, 'categorie', true],
  ['fiche fictive sans marqueur dans le titre', 'fictif-cas.yaml', (f) => { f.titre = 'Titre sans marqueur'; return f; }, 'doit commencer par', true],
  ['fiche de test sans préfixe fictif-', 'cas-sans-prefixe.yaml', (f) => f, 'le nom doit commencer par « fictif- »', true],
  ['fiche fictive en PRODUCTION', 'zz-test-temporaire.yaml', (f) => f, 'fiche fictive interdite hors mode test', false],
  ['marqueur fictif sur une fiche réelle', 'zz-test-temporaire.yaml', (f) => { f.fictif = false; return f; }, 'marqueur fictif présent sur une fiche non fictive', false],
];

let echecs = 0;
try {
  for (const [nom, fichier, transformer, attendu, modeTest] of CAS) {
    rmSync(TMP, { recursive: true, force: true });
    rmSync(FICHIER_PROD_TEMP, { force: true });
    mkdirSync(TMP, { recursive: true });
    const chemin = modeTest ? join(TMP, fichier) : FICHIER_PROD_TEMP;
    writeFileSync(chemin, JSON.stringify(transformer(base()), null, 2));

    const env = { ...process.env };
    delete env.DEMARCHESCI_FIXTURES;
    delete env.DEMARCHESCI_FIXTURES_DIR;
    if (modeTest) Object.assign(env, { DEMARCHESCI_FIXTURES: '1', DEMARCHESCI_FIXTURES_DIR: TMP });
    const r = spawnSync('npx', ['--no-install', 'astro', 'sync'], { env, encoding: 'utf8', shell: process.platform === 'win32' });
    const sortie = `${r.stdout}\n${r.stderr}`;

    const ok = attendu === null ? r.status === 0 : r.status !== 0 && sortie.includes(attendu);
    console.log(`${ok ? '✓' : '✗'} ${nom}${modeTest ? '' : ' [mode production]'}`);
    if (!ok) {
      echecs++;
      console.log(`   attendu : ${attendu === null ? 'succès' : `échec avec « ${attendu} »`} ; code ${r.status}`);
      console.log(sortie.split('\n').filter((l) => /error|erreur|✘|\[/i.test(l)).slice(0, 8).map((l) => `   | ${l}`).join('\n'));
    }
  }
} finally {
  rmSync('.tmp-tests', { recursive: true, force: true });
  rmSync(FICHIER_PROD_TEMP, { force: true });
  // Remet le cache de production dans un état propre.
  spawnSync('npx', ['--no-install', 'astro', 'sync'], { encoding: 'utf8', shell: process.platform === 'win32' });
}

console.log(echecs ? `\n${echecs} cas en échec.` : `\n✓ ${CAS.length} cas conformes.`);
process.exit(echecs ? 1 : 0);
