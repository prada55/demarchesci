// @ts-check
import { defineConfig } from 'astro/config';

// Déploiement GitHub Pages : https://prada55.github.io/demarchesci/
export default defineConfig({
  site: 'https://prada55.github.io',
  base: '/demarchesci',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
