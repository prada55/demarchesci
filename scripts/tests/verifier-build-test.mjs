#!/usr/bin/env node
// Vérifie le rendu de la fiche FICTIVE dans le build de test (dist-test/).
import { existsSync, readFileSync } from 'node:fs';

const D = 'dist-test';
const lire = (p) => (existsSync(`${D}/${p}`) ? readFileSync(`${D}/${p}`, 'utf8') : null);
const fiche = lire('demarches/fictif-exemple-test/index.html');
const liste = lire('demarches/index.html');
const categories = lire('categories/index.html');
const sitemap = lire('sitemap.xml');

const CONTROLES = [
  ['la page de la fiche fictive existe', () => fiche !== null],
  ['bandeau « Fiche fictive de test »', () => fiche.includes('data-fiche-fictive') && fiche.includes('Fiche fictive de test.')],
  ['noindex et pas de canonical', () => fiche.includes('<meta name="robots" content="noindex">') && !fiche.includes('rel="canonical"')],
  ['pas de données structurées pour une fiche fictive', () => !fiche.includes('application/ld+json')],
  ['titre h1', () => /<h1[^>]*>\[FICTIF – TEST\] Démarche d’exemple pour les tests<\/h1>/.test(fiche)],
  ['fil d’Ariane', () => fiche.includes('aria-label="Fil d’Ariane"') && fiche.includes('href="/demarchesci/categories/#etat-civil"')],
  ['toutes les rubriques', () => ['En bref', 'Description', 'Documents à fournir', 'Étapes', 'Frais', 'Délai', 'Sources officielles'].every((t) => fiche.includes(`>${t}</h2>`))],
  ['organisme du référentiel', () => fiche.includes('[FICTIF] Organisme de test (TEST)')],
  ['exigence des documents', () => fiche.includes('(Obligatoire)') && fiche.includes('(Selon votre situation)')],
  ['étapes en liste ordonnée', () => /<ol class="etapes[^"]*"/.test(fiche)],
  ['montant vérifié formaté', () => /1\s234\s?F\s?CFA/.test(fiche)],
  ['délai non vérifié : aucune valeur, renvoi vers l’organisme', () => fiche.includes('Information non vérifiée par DémarchesCI.')],
  ['renvois vers les sources', () => fiche.includes('href="#source-fictif-source-a"') && fiche.includes('id="source-fictif-source-b"')],
  ['liens externes sécurisés', () => fiche.includes('href="https://example.org/fictif/source-a" rel="noopener noreferrer external"')],
  ['date de vérification en français', () => fiche.includes('15 janvier 2026')],
  ['lien depuis la liste des démarches', () => liste.includes('href="/demarchesci/demarches/fictif-exemple-test/"')],
  ['compte par catégorie', () => categories.includes('1 fiche publiée')],
  ['fiche fictive absente du sitemap', () => sitemap !== null && !sitemap.includes('fictif-')],
];

let echecs = 0;
for (const [nom, test] of CONTROLES) {
  let ok = false;
  try { ok = Boolean(test()); } catch { ok = false; }
  console.log(`${ok ? '✓' : '✗'} ${nom}`);
  if (!ok) echecs++;
}
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : `\n✓ ${CONTROLES.length} contrôles conformes.`);
process.exit(echecs ? 1 : 0);
