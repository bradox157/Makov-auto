export const SITE = 'https://makovauto.com';
export const WHATSAPP = '254700206558';
export const DEFAULT_TITLE = 'BMW, Mercedes, Audi & VW Parts in Kenya | Makov Auto';
export const DEFAULT_DESC = 'Makov Auto supplies BMW, Mercedes-Benz, Audi and Volkswagen parts in Nairobi and across Kenya. Buy in-stock parts or request a quote for imports.';

export const slugify = (text: string) => text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const shortId = (id: string) => id.replace(/-/g, '').slice(0, 8);

export type MakePage = { make: string; title: string; h1: string; intro: string };
export const makePages: Record<string, MakePage> = {
  'bmw-parts-kenya': { make: 'BMW', h1: 'BMW parts in Kenya', title: 'BMW Parts in Kenya – Brakes, Engine, Suspension | Makov Auto', intro: 'Looking for BMW parts in Nairobi or anywhere in Kenya? Makov Auto supplies parts for popular BMW models such as the 3 Series (F30) and X5 (F15). Buy what is in stock for quick delivery, or request a quote and we will import the part for you. We check fitment for your exact car before you pay.' },
  'mercedes-benz-parts-kenya': { make: 'Mercedes-Benz', h1: 'Mercedes-Benz parts in Kenya', title: 'Mercedes-Benz Parts in Kenya – Genuine-fit Spares | Makov Auto', intro: 'Makov Auto supplies Mercedes-Benz parts in Nairobi and across Kenya, including popular models such as the C-Class (W205) and E-Class (W213). Buy what is in stock, or request a quote and we will source the part for you. We check fitment before you pay.' },
  'audi-parts-kenya': { make: 'Audi', h1: 'Audi parts in Kenya', title: 'Audi Parts in Kenya – Suspension, Brakes, Engine | Makov Auto', intro: 'Need Audi parts in Kenya? Makov Auto supplies parts for models such as the Audi Q5 (8R) and more. Buy what is in stock, or request a quote and we will import the part for you. We check fitment for your exact car before you pay.' },
  'volkswagen-parts-kenya': { make: 'Volkswagen', h1: 'Volkswagen parts in Kenya', title: 'Volkswagen Parts in Kenya – VW Spares Nairobi | Makov Auto', intro: 'Makov Auto supplies Volkswagen parts in Nairobi and across Kenya, including parts for the Golf GTI (Mk7). Buy what is in stock, or request a quote and we will source the part for you. We check fitment before you pay.' },
};
export const makePathFor = (make: string) => Object.keys(makePages).find((key) => makePages[key].make === make);

export const faqs = [
  { q: 'How do I know a part fits my car?', a: 'Tell us your model, year or VIN. Our parts desk checks the fitment before you pay.' },
  { q: 'Do you deliver outside Nairobi?', a: 'Yes, we deliver across Kenya. We confirm the delivery cost for your area when we call you.' },
  { q: 'What if the part I need is not listed?', a: 'Send a quote request. We source parts that are not in stock and come back with a price and timing before you commit.' },
  { q: 'How do I pay?', a: 'We confirm payment with you when we call, by cash on delivery or M-Pesa.' },
];

const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
};

export function setHead(o: { title: string; description: string; path: string; image?: string }) {
  const url = SITE + o.path;
  document.title = o.title;
  setMeta('name', 'description', o.description);
  setMeta('property', 'og:title', o.title);
  setMeta('property', 'og:description', o.description);
  setMeta('property', 'og:url', url);
  if (o.image) { setMeta('property', 'og:image', o.image); setMeta('name', 'twitter:image', o.image); }
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) { link = document.createElement('link'); link.setAttribute('rel', 'canonical'); document.head.appendChild(link); }
  link.setAttribute('href', url);
}
