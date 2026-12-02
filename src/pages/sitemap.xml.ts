import type { APIRoute } from 'astro';
import { getDemarchesPubliees } from '../data/demarches';
import { withBase } from '../lib/url';

/** Pages fixes indexables (la 404 est exclue). */
const PAGES_FIXES = ['/', '/demarches/', '/categories/', '/a-propos/', '/contact/'];

const echapper = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Sitemap généré au build : pages fixes + fiches publiées (jamais les fiches fictives). */
export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('`site` doit être défini dans astro.config.mjs pour générer le sitemap.');
  const fiches = (await getDemarchesPubliees()).filter((f) => !f.data.fictif);

  const urls = [
    ...PAGES_FIXES.map((p) => ({ loc: new URL(withBase(p), site).href, lastmod: undefined as string | undefined })),
    ...fiches.map((f) => ({
      loc: new URL(withBase(`/demarches/${f.id}/`), site).href,
      lastmod: f.data.derniereVerification,
    })),
  ];

  const corps = urls
    .map((u) => `  <url><loc>${echapper(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${corps}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
