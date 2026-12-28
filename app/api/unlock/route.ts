import { goodPass, onSale, passFor } from '@/lib/pay';

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({})) as { session?: unknown; pass?: unknown };
  if (typeof b.pass === 'string') return Response.json({ ok: goodPass(b.pass) });
  if (!onSale || typeof b.session !== 'string') return Response.json({ ok: false }, { status: 400 });
  try { const pass = await passFor(b.session); return Response.json({ ok: Boolean(pass), pass }); } catch { return Response.json({ ok: false }, { status: 502 }); }
}
