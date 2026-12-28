import { checkout, onSale } from '@/lib/pay';

export async function POST(req: Request) {
  if (!onSale) return Response.json({ error: 'The pack is not on sale yet.' }, { status: 503 });
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  const origin = process.env.SITE_URL ?? `${host?.startsWith('localhost') ? 'http' : 'https'}://${host}`;
  try { return Response.json({ url: await checkout(origin) }); } catch (e) {
    console.error('checkout', (e as Error).message);
    return Response.json({ error: 'The payment page did not open. Nothing was charged. Try again in a minute.' }, { status: 502 });
  }
}
