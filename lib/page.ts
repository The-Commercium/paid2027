// Finds a name, a price and a picture in a page's HTML: product data first, then sharing tags.
export type Found = { name: string | null; price: number | null; currency: string | null; image: string | null };

const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? decode(v.trim()) : null);
const NAMED: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', hellip: '…', trade: '™', reg: '®', ccedil: 'ç', Ccedil: 'Ç', ouml: 'ö', Ouml: 'Ö', uuml: 'ü', Uuml: 'Ü', auml: 'ä', Auml: 'Ä', aring: 'å', Aring: 'Å', szlig: 'ß', eacute: 'é', Eacute: 'É', egrave: 'è', ecirc: 'ê', agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', iacute: 'í', icirc: 'î', oacute: 'ó', ocirc: 'ô', otilde: 'õ', oslash: 'ø', uacute: 'ú', ucirc: 'û', ntilde: 'ñ', Ntilde: 'Ñ' };
// A Turkish shop writes "ı" as &#x131;. Any numbered letter is read, whatever the language.
const decode = (s: string) => s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]{2,6}));/gi, (all, hex?: string, dec?: string, name?: string) => {
  if (name) return NAMED[name] ?? all;
  const n = hex ? parseInt(hex, 16) : Number(dec);
  return n > 31 && n <= 0x10ffff && (n < 0xd800 || n > 0xdfff) ? String.fromCodePoint(n) : ' ';
});
const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/,(?=\d{3}\b)/g, '')) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
};
const code = (v: unknown): string | null => (typeof v === 'string' && /^[A-Za-z]{3}$/.test(v.trim()) ? v.trim().toUpperCase() : null);

function* nodes(v: unknown, depth = 0): Generator<Record<string, unknown>> {
  if (depth > 6 || !v || typeof v !== 'object') return;
  if (Array.isArray(v)) { for (const x of v) yield* nodes(x, depth + 1); return; }
  yield v as Record<string, unknown>;
  for (const k of ['@graph', 'mainEntity', 'hasVariant', 'itemOffered']) yield* nodes((v as Record<string, unknown>)[k], depth + 1);
}

function offer(v: unknown): { price: number; currency: string | null } | null {
  for (const o of (Array.isArray(v) ? v : [v]) as Record<string, unknown>[]) {
    if (!o || typeof o !== 'object') continue;
    const spec = (Array.isArray(o.priceSpecification) ? o.priceSpecification[0] : o.priceSpecification) as Record<string, unknown> | undefined;
    // "From 14.99 to 250.57" is not a price.
    const [low, high] = [num(o.lowPrice), num(o.highPrice)];
    const price = num(o.price) ?? num(spec?.price) ?? (high && high !== low ? null : low);
    if (price) return { price, currency: code(o.priceCurrency) ?? code(spec?.priceCurrency) };
    const inner = offer(o.offers);
    if (inner) return inner;
  }
  return null;
}

const picture = (v: unknown): string | null => {
  const x = Array.isArray(v) ? v[0] : v;
  return text(x) ?? (x && typeof x === 'object' ? text((x as Record<string, unknown>).url) ?? text((x as Record<string, unknown>).contentUrl) : null);
};

// Sizes and colours of one product carry their own names.
const isGroup = (html: string) => /"@type"\s*:\s*"ProductGroup"/.test(html);

export function readPage(html: string, url: string): Found {
  const found: Found = { name: null, price: null, currency: null, image: null };
  const products: Found[] = [];
  for (const m of html.matchAll(/<script[^>]+type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data: unknown;
    try { data = JSON.parse(m[1]!.trim()); } catch { continue; }
    for (const n of nodes(data)) {
      const o = offer(n.offers);
      if (o) products.push({ name: text(n.name), price: o.price, currency: o.currency, image: picture(n.image) });
    }
  }
  const tags = new Map<string, string>();
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const at = (k: string) => m[0].match(new RegExp(`\\b${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
    const k = at('property') ?? at('name') ?? at('itemprop');
    const v = at('content');
    const key = (k?.[1] ?? k?.[2])?.toLowerCase();
    if (key && v && !tags.has(key)) tags.set(key, v[1] ?? v[2] ?? '');
  }
  // A page that lists several things is a shelf, not a product: take the one the page is named after, or none.
  const title = text(tags.get('og:title')) ?? text(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]);
  const same = (a: string | null) => Boolean(a && title?.toLowerCase().includes(a.toLowerCase()));
  const names = new Set(products.map((p) => p.name));
  const one = products.find((p) => same(p.name)) ?? (names.size === 1 || isGroup(html) ? products[0] : undefined);
  if (one) Object.assign(found, one);
  found.price ??= num(tags.get('product:price:amount')) ?? num(tags.get('og:price:amount')) ?? num(tags.get('price'));
  found.currency ??= code(tags.get('product:price:currency')) ?? code(tags.get('og:price:currency')) ?? code(tags.get('pricecurrency'));
  found.name ??= title;
  found.image ??= text(tags.get('og:image:secure_url')) ?? text(tags.get('og:image')) ?? text(tags.get('twitter:image'));
  if (found.image) try { found.image = new URL(found.image, url).href; } catch { found.image = null; }
  return found;
}
