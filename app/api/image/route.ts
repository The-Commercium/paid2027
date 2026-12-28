import { lookup } from 'node:dns/promises';
import { privateAddress, signed } from '@/lib/guard';

const LIMIT = 6_000_000;

// The browser may not read another site's pixels, so the picture passes through here. Only addresses this server signed.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const u = q.get('u') ?? '';
  if (!signed('image', u, q.get('s') ?? '')) return new Response(null, { status: 403 });
  try {
    const url = new URL(u);
    const at = await lookup(url.hostname, { all: true });
    if (url.protocol !== 'https:' || url.port || at.some((a) => privateAddress(a.address))) return new Response(null, { status: 403 });
    const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12_000), headers: { accept: 'image/webp,image/jpeg,image/png' } });
    const type = r.headers.get('content-type')?.split(';')[0] ?? '';
    if (!r.ok || !r.body || !/^image\/(jpeg|png|webp|avif|gif)$/.test(type)) return new Response(null, { status: 415 });
    const parts: Uint8Array[] = [];
    let size = 0;
    for await (const part of r.body) { size += part.length; if (size > LIMIT) return new Response(null, { status: 413 }); parts.push(part); }
    return new Response(Buffer.concat(parts), { headers: { 'content-type': type, 'cache-control': 'public, max-age=86400' } });
  } catch {
    return new Response(null, { status: 502 });
  }
}
