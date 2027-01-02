import { createHash } from 'node:crypto';
import { appendFile, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { SITES } from '@/lib/from';
import { isHome } from '@/lib/home';

// Counts what happens on the pages. One line per event: the time, the event, the language, and 'ad' or 'kit' if one of our own advertisements or the printable kit brought the visit. The event 'from' says which kind of site the visit came from, a word from a short list. No name, no address, no cookie.
export const dynamic = 'force-dynamic';
const FILE = process.env.COUNT_FILE ?? `${homedir()}/paid2027-count.log`;
const READER = 'd7795d673b038b8ad83a98204c97e292fb9728428284ae722bf0d4f139a721d1'; // the hash of the key that may read the totals
const EVENTS = new Set(['make', 'sent', 'open', 'next', 'back', 'store', 'picture', 'see', 'tap', 'print', 'keep', 'lock', 'app', 'card', 'ticket', 'kit', 'pdf', 'wall', 'walls', 'from', 'mum', 'mum-own', 'mum-sent', 'mum-kept', 'mum-app',
  'i-open', 'i-print', 'i-wall', 'i-buy']); // the iPhone app: opened, a receipt printed, the purchase screen shown, the pack bought
let second = 0, seen = 0;

export async function POST(req: Request) {
  const [event = '', lang = '', by = ''] = (await req.text()).slice(0, 32).split(' ');
  const now = Math.floor(Date.now() / 1000);
  if (now !== second) { second = now; seen = 0; }
  if (EVENTS.has(event) && isHome(lang) && ++seen <= 200) await appendFile(FILE, `${now} ${event} ${lang}${by === 'ad' || by === 'kit' || (event === 'from' && SITES.some((s) => s === by)) ? ` ${by}` : ''}\n`).catch(() => {});
  return new Response(null, { status: 204 });
}

export async function GET(req: Request) {
  if (createHash('sha256').update(req.headers.get('x-key') ?? '').digest('hex') !== READER) return new Response(null, { status: 404 });
  const since = Number(new URL(req.url).searchParams.get('since')) || 0;
  const events: Record<string, number> = {}, langs: Record<string, number> = {}, hours: Record<string, number> = {}, home: Record<string, Record<string, number>> = {}, ads: typeof home = {}, kit: typeof home = {}, from: typeof home = {};
  for (const line of (await readFile(FILE, 'utf8').catch(() => '')).split('\n')) {
    const [at, event, lang, by] = line.split(' ');
    if (!event || !lang || Number(at) < since) continue;
    events[event] = (events[event] ?? 0) + 1;
    if (event === 'from' && by) { const h = (from[by] ??= {}); h[lang] = (h[lang] ?? 0) + 1; continue; }
    if (/^(see|tap|print|keep|lock|app|card|ticket|kit|pdf|walls?|mum.*|i-.+)$/.test(event)) for (const all of by === 'ad' ? [home, ads] : by === 'kit' ? [home, kit] : [home]) { const h = (all[lang] ??= {}); h[event] = (h[event] ?? 0) + 1; }
    if (event === 'open') { langs[lang] = (langs[lang] ?? 0) + 1; const h = new Date(Number(at) * 1000).toISOString().slice(0, 13); hours[h] = (hours[h] ?? 0) + 1; }
  }
  return Response.json({ events, langs, hours, home, ads, kit, from });
}
