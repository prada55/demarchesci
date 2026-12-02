#!/usr/bin/env node
// GARDE-FOU : échoue si un contenu de test (fiche fictive) apparaît dans un build.
// Usage : node scripts/verifier-build-production.mjs [dossier]   (par défaut : dist)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dossier = process.argv[2] ?? 'dist';
const MARQUEURS = [
  'data-fiche-fictive', // bandeau des fiches fictives
  '[FICTIF', // marqueur obligatoire des titres et contenus fictifs
  'fictif-', // préfixe réservé des slugs, organismes et sources de test
  'example.org', // domaine réservé utilisé par les fiches de test
];

if (!existsSync(dossier)) {
  console.error(`✗ Dossier introuvable : ${dossier} (lancer d'abord le build).`);
  process.exit(1);
}

const problemes = [];
const parcourir = (chemin) => {
  for (const nom of readdirSync(chemin)) {
    const p = join(chemin, nom);
    const rel = relative(dossier, p);
    if (nom.startsWith('fictif-')) problemes.push(`chemin réservé aux tests : ${rel}`);
    if (statSync(p).isDirectory()) {
      parcourir(p);
    } else if (/\.(html|xml|txt|json|js|css)$/.test(nom)) {
      const contenu = readFileSync(p, 'utf8');
      for (const m of MARQUEURS) if (contenu.includes(m)) problemes.push(`« ${m} » trouvé dans ${rel}`);
    }
  }
};
parcourir(dossier);

if (problemes.length) {
  console.error(`✗ Contenu de test détecté dans « ${dossier} » — ce build ne doit pas être publié :`);
  for (const p of problemes) console.error(`   - ${p}`);
  process.exit(1);
}
console.log(`✓ Aucun contenu de test dans « ${dossier} ».`);
