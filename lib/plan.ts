// The sums on the receipt. Money is kept in the currency's smallest unit, so nothing drifts.
export type Wish = {
  id: string;
  name: string;
  store: string;
  minor: number;
  currency: string;
  due: string; // YYYY-MM-DD
  picture?: string; // the 1-bit print, as a data URL
  saved?: number; // put aside so far, in the same unit as minor
  tap?: true; // printed with one of the six keys
};

// Shops in Taiwan and Indonesia do not print cents, whatever the standard says.
export const digits = (currency: string): number =>
  currency === 'TWD' || currency === 'IDR' ? 0 : new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

export const toMinor = (amount: number, currency: string): number => Math.round(amount * 10 ** digits(currency));

export const local = (lang: string) => (lang === 'en' ? 'en-GB' : `${lang === 'zh' ? 'zh-Hant' : lang}-u-ca-gregory-nu-latn`);
export function money(minor: number, currency: string, lang = 'en'): string {
  const d = digits(currency);
  return new Intl.NumberFormat(local(lang), { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d }).format(minor / 10 ** d);
}

export function weeksUntil(due: string, today: Date): number {
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(1, Math.floor((Date.parse(`${due}T00:00:00Z`) - start) / 604_800_000));
}

// Equal payments, rounded up; the last one is whatever is left.
export function plan(minor: number, weeks: number): { weekly: number; last: number; count: number } {
  const weekly = Math.ceil(minor / weeks);
  const count = Math.ceil(minor / weekly);
  return { weekly, count, last: minor - weekly * (count - 1) };
}

// One total per currency: the app never converts money.
export function totals(wishes: Wish[], today: Date): { currency: string; minor: number; weekly: number }[] {
  const by = new Map<string, { minor: number; weekly: number }>();
  for (const w of wishes) {
    const t = by.get(w.currency) ?? { minor: 0, weekly: 0 };
    t.minor += w.minor;
    t.weekly += plan(w.minor, weeksUntil(w.due, today)).weekly;
    by.set(w.currency, t);
  }
  return [...by].map(([currency, t]) => ({ currency, ...t }));
}

// "1,299.00", "1.299,00", "1 299", "£1,299" -> 1299
export function readAmount(text: string): number | null {
  const s = text.replace(/[^\d.,]/g, '');
  if (!/\d/.test(s)) return null;
  const at = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
  const tail = at < 0 ? '' : s.slice(at + 1);
  const seps = (s.match(/[.,]/g) ?? []).length;
  const decimal = at >= 0 && (tail.length === 1 || tail.length === 2 || (tail.length !== 3 && seps === 1));
  const whole = (decimal ? s.slice(0, at) : s).replace(/[.,]/g, '');
  const n = Number(`${whole || '0'}.${decimal ? tail || '0' : '0'}`);
  return Number.isFinite(n) && n > 0 ? n : null;
}
