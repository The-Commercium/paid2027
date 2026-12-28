import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

// Signs what the server hands out, so it can trust it when it comes back.
const secret = process.env.APP_SECRET || randomBytes(32).toString('hex');
export const sign = (kind: string, value: string): string => createHmac('sha256', secret).update(`${kind}\n${value}`).digest('base64url');
export function signed(kind: string, value: string, mac: string): boolean {
  const a = Buffer.from(sign(kind, value));
  const b = Buffer.from(mac);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function privateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const s = ip.toLowerCase();
    const v4 = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)?.[1];
    return v4 ? privateAddress(v4) : !/^[23]/.test(s); // only global unicast is public
  }
  const [a, b] = ip.split('.').map(Number) as [number, number];
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19));
}

export function webAddress(input: string): URL | null {
  const raw = input.trim();
  if (!raw || raw.length > 2000) return null;
  let u: URL;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port) return null;
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) || !/\.[a-z][a-z0-9-]+$/i.test(host) || /\.(local|internal|localhost|test|example|invalid)$/i.test(host)) return null;
  u.hash = '';
  return u;
}

// Page reads cost credits. One small window per visitor, and one for the whole day.
const seen = new Map<string, number[]>();
let day = '';
let used = 0;
export function mayRead(who: string, now = Date.now(), perHour = 20, perDay = Number(process.env.READS_PER_DAY || 1500)): boolean {
  const d = new Date(now).toISOString().slice(0, 10);
  if (d !== day) { day = d; used = 0; seen.clear(); }
  const mine = (seen.get(who) ?? []).filter((t) => now - t < 3_600_000);
  if (mine.length >= perHour || used >= perDay) return false;
  mine.push(now);
  seen.set(who, mine);
  used += 1;
  return true;
}
