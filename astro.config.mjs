// @ts-check
import { defineConfig } from 'astro/config';

// Mode test (npm run build:test) : fiches fictives chargées. Cache séparé pour
// qu'aucune donnée de test ne puisse être réutilisée par un build de production.
const modeTest = process.env.DEMARCHESCI_FIXTURES === '1';

// Déploiement GitHub Pages : https://prada55.github.io/demarchesci/
export default defineConfig({
  cacheDir: modeTest ? './node_modules/.astro-test' : './node_modules/.astro',
  site: 'https://prada55.github.io',
  base: '/demarchesci',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
