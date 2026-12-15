import { SITE, makePages, partSlug, getProducts, esc } from './_lib.js';

export default async function handler(req, res) {
  const list = await getProducts();
  const url = (loc, priority, lastmod) => `  <url><loc>${esc(loc)}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}<priority>${priority}</priority></url>`;
  const rows = [
    url(SITE + '/', '1.0'),
    ...Object.keys(makePages).map((k) => url(`${SITE}/${k}`, '0.9')),
    ...list.map((p) => url(`${SITE}/parts/${partSlug(p)}`, '0.8', p.created_at)),
  ];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`);
}
