// Finds a name, a price and a picture in a page's HTML: product data first, then sharing tags.
export type Found = { name: string | null; price: number | null; currency: string | null; image: string | null };

const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? decode(v.trim()) : null);
const decode = (s: string) => s.replace(/&(amp|quot|#39|#x27|apos|lt|gt|nbsp);/g, (_, e: string) => ({ amp: '&', quot: '"', '#39': "'", '#x27': "'", apos: "'", lt: '<', gt: '>', nbsp: ' ' })[e] ?? '');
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
    const price = num(o.price) ?? num(o.lowPrice) ?? num(spec?.price);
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

export function readPage(html: string, url: string): Found {
  const found: Found = { name: null, price: null, currency: null, image: null };
  for (const m of html.matchAll(/<script[^>]+type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data: unknown;
    try { data = JSON.parse(m[1]!.trim()); } catch { continue; }
    for (const n of nodes(data)) {
      const o = offer(n.offers);
      if (!o || found.price) continue;
      Object.assign(found, { name: text(n.name) ?? found.name, price: o.price, currency: o.currency, image: picture(n.image) ?? found.image });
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
  found.price ??= num(tags.get('product:price:amount')) ?? num(tags.get('og:price:amount')) ?? num(tags.get('price'));
  found.currency ??= code(tags.get('product:price:currency')) ?? code(tags.get('og:price:currency')) ?? code(tags.get('pricecurrency'));
  found.name ??= text(tags.get('og:title')) ?? text(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]);
  found.image ??= text(tags.get('og:image:secure_url')) ?? text(tags.get('og:image')) ?? text(tags.get('twitter:image'));
  if (found.image) try { found.image = new URL(found.image, url).href; } catch { found.image = null; }
  return found;
}
