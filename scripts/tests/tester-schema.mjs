#!/usr/bin/env node
// Vérifie le schéma des fiches dans un vrai build Astro (`astro sync`), avec des
// registres FICTIFS injectés (tests/fixtures/referentiels.json).
// Chaque cas part d'une fiche fictive valide, applique UNE modification, et exige
// soit un échec contenant le message attendu, soit un succès (avec alerte éventuelle).
// Les fichiers YAML sont écrits en JSON (le JSON est du YAML valide).
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ENV_TEST } from '../build-test.mjs';

const TMP = '.tmp-tests/fiches';
const FICHIER_PROD_TEMP = 'src/content/demarches/zz-test-temporaire.yaml';
const REGISTRES_INVALIDES = '.tmp-tests/referentiels-invalides.json';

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
  sources: [{ id: 'fictif-a', titre: '[FICTIF] Source', organismeId: 'fictif-organisme-test', type: 'site-officiel', url: 'https://example.org/a', consulteeLe: '2026-01-10' }],
  statut: 'publie',
  derniereVerification: '2026-01-10',
});

/** Fiche dont toutes les dates sont ramenées au 2025-07-01 (plus de 6 mois avant le 2026-02-01). */
const ancienne = (f) => {
  f.derniereVerification = '2025-07-01';
  f.sources[0].consulteeLe = '2025-07-01';
  f.frais.verifieLe = '2025-07-01';
  return f;
};

// [nom, fichier, transformation, attendu, options]
//   attendu : null = succès ; chaîne = échec contenant ce message
//   options : { prod: true } (fichier dans src/content, mode production),
//             { date }, { alerte: 'texte attendu' }, { registres: objet JSON }
const CAS = [
  ['T4 – parcours de publication valide avec registres injectés', 'fictif-temoin.yaml', (f) => f, null, {}],
  ['document sans source', 'fictif-cas.yaml', (f) => { f.documents[0].sources = []; return f; }, 'au moins une source doit être citée', {}],
  ['étape citant une source inconnue', 'fictif-cas.yaml', (f) => { f.etapes[0].sources = ['inexistante']; return f; }, 'source inconnue : inexistante', {}],
  ['frais vérifiés sans source', 'fictif-cas.yaml', (f) => { f.frais.sources = []; return f; }, 'au moins une source doit être citée', {}],
  ['frais vérifiés sans montant', 'fictif-cas.yaml', (f) => { f.frais.valeur = []; return f; }, 'frais', {}],
  ['statut de frais inconnu', 'fictif-cas.yaml', (f) => { f.frais = { statut: 'estime', valeur: [] }; return f; }, 'frais', {}],
  ['montant négatif', 'fictif-cas.yaml', (f) => { f.frais.valeur[0].montant = -5; return f; }, 'montant', {}],
  ['date dans le futur', 'fictif-cas.yaml', (f) => { f.sources[0].consulteeLe = '2999-01-01'; return f; }, 'date dans le futur', {}],
  ['consultation après la dernière vérification', 'fictif-cas.yaml', (f) => { f.sources[0].consulteeLe = '2026-01-20'; return f; }, 'postérieure à la dernière vérification', {}],
  ['source sur un hôte non enregistré', 'fictif-cas.yaml', (f) => { f.sources[0].url = 'https://domaine-non-valide.test/page'; return f; }, 'absent de src/data/sources-autorisees.ts', {}],
  ['source sur un sous-domaine non enregistré', 'fictif-cas.yaml', (f) => { f.sources[0].url = 'https://sous.example.org/page'; return f; }, 'hôte « sous.example.org » absent', {}],
  ['source en http', 'fictif-cas.yaml', (f) => { f.sources[0].url = 'http://example.org/a'; return f; }, 'https obligatoire', {}],
  ['source avec un port non standard', 'fictif-cas.yaml', (f) => { f.sources[0].url = 'https://example.org:8443/a'; return f; }, 'port non standard (8443) refusé', {}],
  ['organisme de la fiche absent du registre', 'fictif-cas.yaml', (f) => { f.organisme.id = 'organisme-inconnu'; return f; }, 'organisme absent du registre', {}],
  ['organisme de la source absent du registre', 'fictif-cas.yaml', (f) => { f.sources[0].organismeId = 'organisme-inconnu'; return f; }, 'organisme de la source absent du registre', {}],
  ['T5 – organisme de la source différent du propriétaire du domaine', 'fictif-cas.yaml', (f) => { f.sources[0].organismeId = 'fictif-portail-test'; return f; }, 'différent du propriétaire du domaine', {}],
  ['ancien champ texte « organisme » dans une source', 'fictif-cas.yaml', (f) => { delete f.sources[0].organismeId; f.sources[0].organisme = 'Texte libre'; return f; }, 'organismeId', {}],
  ['identifiants de source en double', 'fictif-cas.yaml', (f) => { f.sources.push({ ...f.sources[0] }); return f; }, 'identifiant de source en double', {}],
  ['résumé trop long', 'fictif-cas.yaml', (f) => { f.resume = 'x'.repeat(161); return f; }, '160 caractères maximum', {}],
  ['catégorie inconnue', 'fictif-cas.yaml', (f) => { f.categorie = 'inconnue'; return f; }, 'categorie', {}],
  ['fiche fictive sans marqueur dans le titre', 'fictif-cas.yaml', (f) => { f.titre = 'Titre sans marqueur'; return f; }, 'doit commencer par', {}],
  ['fiche de test sans préfixe fictif-', 'cas-sans-prefixe.yaml', (f) => f, 'le nom doit commencer par « fictif- »', {}],
  ['D4 – registres de plus de 6 mois : publication refusée et alerte', 'fictif-cas.yaml', (f) => f,
    'vérification de plus de 6 mois, nouvelle vérification requise', { date: '2026-09-01', alerte: 'Vérification expirée : domaine « example.org »' }],
  ['D4 – fiche de plus de 6 mois : alerte, sans blocage', 'fictif-cas.yaml', ancienne, null,
    { alerte: 'Nouvelle vérification requise' }],
  ['brouillon citant un hôte non enregistré : accepté (aucune page produite)', 'fictif-cas.yaml',
    (f) => { f.statut = 'brouillon'; f.sources[0].url = 'https://domaine-non-valide.test/page'; return f; }, null, {}],
  ['registre de domaines invalide : le build échoue', 'fictif-cas.yaml', (f) => f, 'Registres invalides', {
    registres: (() => {
      const r = JSON.parse(readFileSync(ENV_TEST.DEMARCHESCI_REFERENTIELS_TEST, 'utf8'));
      r.domaines[1].domaine = 'Example.org';
      return r;
    })(),
  }],
  ['fiche fictive en PRODUCTION', 'zz-test-temporaire.yaml', (f) => f, 'fiche fictive interdite hors mode test', { prod: true }],
  ['marqueur fictif sur une fiche réelle', 'zz-test-temporaire.yaml', (f) => { f.fictif = false; return f; }, 'marqueur fictif présent sur une fiche non fictive', { prod: true }],
  ['fiche publiée en PRODUCTION avec registres vides : refusée', 'zz-test-temporaire.yaml',
    (f) => { f.fictif = false; f.titre = 'Cas de test'; return f; }, 'organisme absent du registre', { prod: true }],
];

let echecs = 0;
try {
  for (const [nom, fichier, transformer, attendu, options] of CAS) {
    rmSync('.tmp-tests', { recursive: true, force: true });
    rmSync(FICHIER_PROD_TEMP, { force: true });
    mkdirSync(TMP, { recursive: true });
    const chemin = options.prod ? FICHIER_PROD_TEMP : join(TMP, fichier);
    writeFileSync(chemin, JSON.stringify(transformer(base()), null, 2));

    const env = { ...process.env };
    for (const cle of Object.keys(ENV_TEST)) delete env[cle];
    if (!options.prod) {
      Object.assign(env, ENV_TEST, { DEMARCHESCI_FIXTURES_DIR: TMP });
      if (options.date) env.DEMARCHESCI_DATE_REFERENCE = options.date;
      if (options.registres) {
        writeFileSync(REGISTRES_INVALIDES, JSON.stringify(options.registres));
        env.DEMARCHESCI_REFERENTIELS_TEST = REGISTRES_INVALIDES;
      }
    }
    const r = spawnSync('npx', ['--no-install', 'astro', 'sync'], { env, encoding: 'utf8', shell: process.platform === 'win32' });
    const sortie = `${r.stdout}\n${r.stderr}`;

    let ok = attendu === null ? r.status === 0 : r.status !== 0 && sortie.includes(attendu);
    if (ok && options.alerte) ok = sortie.includes('ALERTE') && sortie.includes(options.alerte);
    console.log(`${ok ? '✓' : '✗'} ${nom}${options.prod ? ' [mode production]' : ''}`);
    if (!ok) {
      echecs++;
      console.log(`   attendu : ${attendu === null ? 'succès' : `échec avec « ${attendu} »`}${options.alerte ? ` + alerte « ${options.alerte} »` : ''} ; code ${r.status}`);
      console.log(sortie.split('\n').filter((l) => /error|erreur|ALERTE|✘|- /i.test(l)).slice(0, 10).map((l) => `   | ${l}`).join('\n'));
    }
  }
} finally {
  rmSync('.tmp-tests', { recursive: true, force: true });
  rmSync(FICHIER_PROD_TEMP, { force: true });
  // Remet le cache de production dans un état propre.
  const env = { ...process.env };
  for (const cle of Object.keys(ENV_TEST)) delete env[cle];
  spawnSync('npx', ['--no-install', 'astro', 'sync'], { env, encoding: 'utf8', shell: process.platform === 'win32' });
}

console.log(echecs ? `\n${echecs}/${CAS.length} cas en échec.` : `\n✓ ${CAS.length} cas conformes.`);
process.exit(echecs ? 1 : 0);
