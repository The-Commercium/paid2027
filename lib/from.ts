// Which kind of site brought a visit: one word from this list, never the address itself.
export const SITES = ['google', 'bing', 'yandex', 'duckduckgo', 'naver', 'yahoo', 'pinterest', 'instagram', 'facebook', 'youtube', 'tiktok', 'threads', 'reddit', 'producthunt', 'ycombinator', 'mail', 'other', 'none'] as const;
export type Site = (typeof SITES)[number];

export function from(referrer: string, own: string, agent = ''): Site | null {
  if (/Instagram/.test(agent)) return 'instagram';
  if (/Pinterest/.test(agent)) return 'pinterest';
  if (/FBAN|FBAV/.test(agent)) return 'facebook';
  let host = '';
  try { host = new URL(referrer).hostname; } catch { return 'none'; }
  if (host === own || host.endsWith('.stripe.com')) return null; // moved on inside the site, or came back from the payment
  if (/^(mail|outlook|webmail|e\.mail)\.|\.mail\.|com\.google\.android\.gm/.test(`${host}.`)) return 'mail';
  if (/^(www\.)?youtu\.be$/.test(host)) return 'youtube';
  return SITES.find((s) => host.split('.').includes(s)) ?? 'other';
}
