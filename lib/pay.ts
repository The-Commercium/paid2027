import { sign, signed } from './guard.ts';

// Stripe Checkout over its HTTP API. A paid session becomes a signed pass that the browser keeps.
const key = process.env.STRIPE_SECRET_KEY;
const price = process.env.STRIPE_PRICE_ID;
export const onSale = Boolean(key && price);

async function stripe(path: string, body?: Record<string, string>) {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${key}`, ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body: body && new URLSearchParams(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!r.ok) throw new Error(`stripe ${r.status}`);
  return r.json();
}

export async function checkout(origin: string): Promise<string> {
  const s = await stripe('checkout/sessions', {
    mode: 'payment',
    'line_items[0][price]': price!,
    'line_items[0][quantity]': '1',
    'metadata[product]': 'paid2027-pack',
    success_url: `${origin}/?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/#pack`,
  });
  return s.url;
}

export async function passFor(session: string): Promise<string | null> {
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(session)) return null;
  const s = await stripe(`checkout/sessions/${session}`);
  return s.payment_status === 'paid' && s.metadata?.product === 'paid2027-pack' ? `${session}.${sign('pack', session)}` : null;
}

export function goodPass(pass: string): boolean {
  const at = pass.lastIndexOf('.');
  return at > 0 && signed('pack', pass.slice(0, at), pass.slice(at + 1));
}
