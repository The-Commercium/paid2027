// A receipt that one person prints for another. It travels inside the link, after the #, and browsers never send that part to a server.
export const LANGS = { en: 'English', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', tr: 'Türkçe' } as const;
export type Lang = keyof typeof LANGS;
export const isLang = (l: unknown): l is Lang => typeof l === 'string' && Object.hasOwn(LANGS, l);
export type Gift = { lang: Lang; to: string; from: string; wishes: string[] };
export const NAME = 20, WISH = 52, MOST = 3;

// Control characters and text-direction tricks go, then the length is cut.
const clean = (s: unknown, most: number): string =>
  typeof s === 'string' ? [...s.replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069\s]+/g, ' ').trim()].slice(0, most).join('').trim() : '';

export function tidy(g: { lang?: unknown; to?: unknown; from?: unknown; wishes?: unknown[] }): Gift | null {
  const to = clean(g.to, NAME), wishes = (g.wishes ?? []).map((w) => clean(w, WISH)).filter(Boolean).slice(0, MOST);
  return to && wishes.length ? { lang: isLang(g.lang) ? g.lang : 'en', to, from: clean(g.from, NAME), wishes } : null;
}

export function seal(g: Gift): string {
  const bytes = new TextEncoder().encode(JSON.stringify([g.lang, g.to, g.from, ...g.wishes]));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unseal(code: string): Gift | null {
  if (!code || code.length > 1500) return null;
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const [lang, to, from, ...wishes] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    return tidy({ lang, to, from, wishes });
  } catch { return null; }
}
