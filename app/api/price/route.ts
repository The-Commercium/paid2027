import ContextDev from 'context.dev';
import { mayRead, sign, webAddress } from '@/lib/guard';
import { readPage, type Found } from '@/lib/page';

export const maxDuration = 60;
const key = process.env.CONTEXT_DEV_API_KEY;
const kept = new Map<string, { at: number; found: Found }>();

// With a key Context.dev reads the product itself. Without one it still opens the page, and we read its product data.
async function look(url: string): Promise<Found> {
  const client = new ContextDev({ apiKey: key ?? '', timeout: 45_000, maxRetries: 0, ...(key ? {} : { defaultHeaders: { Authorization: null } }) });
  if (key) {
    const page = await client.web.scrape({ url, formats: { product: true, html: true } });
    const p = page.product?.data?.product;
    const own = readPage(page.html?.data ?? '', url);
    if (p?.price) return { name: p.name ?? own.name, price: p.price, currency: p.currency ?? own.currency, image: p.images?.[0] ?? own.image };
    return own;
  }
  const page = await client.web.scrape({ url, formats: { html: true } });
  return readPage(page.html?.data ?? '', url);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { url?: unknown } | null;
  const url = webAddress(typeof body?.url === 'string' ? body.url : '');
  if (!url) return Response.json({ error: 'That is not a web address. Paste the link of the page, or type the name and price yourself.' }, { status: 400 });
  const store = url.hostname.replace(/^www\./, '');
  const hit = kept.get(url.href);
  let found = hit && Date.now() - hit.at < 6 * 3_600_000 ? hit.found : null;
  if (!found) {
    const who = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (!mayRead(who)) return Response.json({ store, error: 'The till has read a lot of pages. Type the name and price yourself, or try again in an hour.' }, { status: 429 });
    try {
      found = await look(url.href);
    } catch (e) {
      console.error('price', store, e instanceof ContextDev.APIError ? `${e.status} ${(e.error as { error_code?: string } | undefined)?.error_code ?? ''}` : (e as Error).name);
      return Response.json({ store, error: 'That page would not open. Type the name and price yourself.' }, { status: 502 });
    }
    if (kept.size > 500) kept.delete(kept.keys().next().value!);
    if (found.price) kept.set(url.href, { at: Date.now(), found });
  }
  const image = found.image?.startsWith('https://') ? found.image : null;
  return Response.json({ ...found, store, image: image && `/api/image?u=${encodeURIComponent(image)}&s=${sign('image', image)}` });
}
