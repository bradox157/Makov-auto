import { SITE, makePages, faqs, partSlug, shortId, kes, esc, clip, getProducts } from './_lib.js';

const DESC = 'Makov Auto supplies BMW, Mercedes-Benz, Audi and Volkswagen parts in Nairobi and across Kenya. Buy in-stock parts or request a quote for imports.';
const HIDE = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });

export default async function handler(req, res) {
  const { type } = req.query;
  const slug = String(req.query.slug || '');
  const list = await getProducts();
  let head; let body; let data = []; let status = 200;

  if (type === 'part') {
    const p = list.find((x) => slug === partSlug(x) || slug.endsWith('-' + shortId(x.id)));
    if (!p) {
      status = 404;
      head = { title: 'Part not found | Makov Auto', description: DESC, path: `${SITE}/parts/${slug}`, robots: 'noindex' };
      body = '<h1>Part not found</h1><p><a href="/">Back to Makov Auto</a></p>';
    } else if (slug !== partSlug(p)) {
      res.statusCode = 301;
      res.setHeader('Location', `/parts/${partSlug(p)}`);
      return res.end();
    } else {
      const url = `${SITE}/parts/${partSlug(p)}`;
      const mk = Object.keys(makePages).find((k) => makePages[k].make === p.make);
      head = {
        title: clip(`${p.name} – ${p.vehicle || p.make} | Makov Auto Kenya`, 70),
        description: clip(`${p.name}${p.vehicle ? ' for ' + p.vehicle : ''}. ${p.stock === 'in_stock' ? 'In stock' : 'Import on request'} at Makov Auto, Nairobi. ${kes(p.price)}. Fitment checked before you pay.`, 158),
        path: url, image: p.image,
      };
      body = `<h1>${esc(p.name)}</h1><p>${esc(p.make)} · ${esc(p.category)} · ${esc(p.vehicle)}</p><p>${kes(p.price)}</p><p>${esc(p.description)}</p><p><a href="/">Makov Auto</a>${mk ? ` · <a href="/${mk}">${esc(p.make)} parts in Kenya</a>` : ''}</p>`;
      data = [
        { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description || head.description, image: p.image ? [p.image] : undefined, sku: shortId(p.id), category: p.category, brand: { '@type': 'Brand', name: p.make },
          offers: { '@type': 'Offer', url, priceCurrency: 'KES', price: Number(p.price), availability: p.stock === 'in_stock' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder', seller: { '@type': 'Organization', name: 'Makov Auto' } } },
        crumbs([['Home', SITE + '/'], ...(mk ? [[`${p.make} parts`, `${SITE}/${mk}`]] : []), [p.name, url]]),
      ];
    }
  } else {
    const key = String(req.query.key || '');
    const mp = makePages[key];
    if (!mp) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
    const url = `${SITE}/${key}`;
    const items = list.filter((p) => p.make === mp.make);
    head = { title: mp.title, description: clip(mp.intro, 158), path: url };
    body = `<h1>${esc(mp.h1)}</h1><p>${esc(mp.intro)}</p><ul>${items.map((p) => `<li><a href="/parts/${partSlug(p)}">${esc(p.name)}</a> – ${esc(p.vehicle)} – ${kes(p.price)}</li>`).join('')}</ul><h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`;
    data = [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: mp.h1, description: mp.intro, url,
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/parts/${partSlug(p)}`, name: p.name })) } },
      crumbs([['Home', SITE + '/'], [`${mp.make} parts`, url]]),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ];
  }

  const origin = 'https://' + (req.headers['x-forwarded-host'] || req.headers.host);
  let tpl;
  try { tpl = await (await fetch(origin + '/index.html')).text(); } catch { tpl = ''; }
  if (!tpl.includes('<div id="root">')) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }

  const tags = [
    `<title>${esc(head.title)}</title>`,
    `<meta name="description" content="${esc(head.description)}" />`,
    `<link rel="canonical" href="${esc(head.path)}" />`,
    head.robots ? `<meta name="robots" content="${head.robots}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Makov Auto" />`,
    `<meta property="og:title" content="${esc(head.title)}" />`,
    `<meta property="og:description" content="${esc(head.description)}" />`,
    `<meta property="og:url" content="${esc(head.path)}" />`,
    `<meta property="og:image" content="${esc(head.image || SITE + '/og-image.jpg')}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:image" content="${esc(head.image || SITE + '/og-image.jpg')}" />`,
    ...data.map(ld),
  ].filter(Boolean).join('\n    ');

  const html = tpl
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta (?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>\s*/g, '')
    .replace(/<link rel="canonical"[^>]*>\s*/, '')
    .replace('</head>', `    ${tags}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"><div style="${HIDE}">${body}</div></div>`);

  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.end(html);
}
