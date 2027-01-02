// The receipt is drawn once, on a canvas. The screen, the download, the wallpaper and the print sheet all use this drawing.
import type { Gift } from '@/lib/gift';
import type { HomeLang } from '@/lib/home';
import { mumShort, MUM, times } from '@/lib/mum';
import { PAPER } from '@/lib/paper';
import { local, money, plan, weeksUntil, type Wish } from '@/lib/plan';
import { random, seed, wrap } from '@/lib/print';
import { QR } from '@/lib/qr';
import { SLIP } from '@/lib/words';

export const W = 380;
const PAD = 26;
const COLS = 32; // at 17 px
const BOLD_COLS = 30; // at 18 px bold
const SITE = process.env.NEXT_PUBLIC_SITE_NAME ?? 'paid2027.com'; // printed at the foot once the address is ours
const INK = '#26282b';
const RED = '#d21f2b';

export type Fonts = { mono: string; stamp: string };
type Line = (c: CanvasRenderingContext2D, y: number) => void;

const day = (iso: string, lang: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(local(lang), { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).toLocaleUpperCase(lang);
const put = (c: CanvasRenderingContext2D, s: string, side: CanvasTextAlign, x: number, y: number, most: number) => { c.direction = /[\u0590-\u08ff]/.test(s) ? 'rtl' : 'ltr'; c.textAlign = side; c.fillText(s, x, y, most); };

// One roll of paper: what to print, line by line. Nothing is drawn until press() runs.
function roll(fonts: Fonts, rnd: () => number, flip = false) {
  const lines: [number, Line][] = [];
  const add = (h: number, f: Line = () => {}) => { lines.push([h, f]); };
  const all = W - PAD * 2, [from, to] = flip ? [W - PAD, PAD] : [PAD, W - PAD];
  const row = (a: string, b = '', size = 17, weight = '400') => add(size * 1.42, (c, y) => {
    c.font = `${weight} ${size}px ${fonts.mono}`;
    const room = b ? Math.min(all * 0.7, c.measureText(b).width) + 8 : 0;
    put(c, a, flip ? 'right' : 'left', from, y + size, all - room);
    if (b) put(c, b, flip ? 'left' : 'right', to, y + size, all * 0.7);
  });
  const mid = (s: string, size = 17, weight = '400', track = 0) => add(size * 1.42, (c, y) => {
    const t = /^[\u0000-\u052f\u2000-\u206f]*$/.test(s) ? track : 0; // letters that join must stay together
    c.font = `${weight} ${size}px ${fonts.mono}`; c.letterSpacing = `${t}px`;
    put(c, s, 'center', W / 2 + t / 2, y + size, all); c.letterSpacing = '0px';
  });
  const rule = () => add(20, (c, y) => {
    c.save(); c.setLineDash([5, 4]); c.lineWidth = 1.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(PAD, y + 10); c.lineTo(W - PAD, y + 10); c.stroke(); c.restore();
  });
  const bars = () => add(58, (c, y) => {
    c.fillStyle = INK;
    for (let x = PAD + 18; x < W - PAD - 18;) { const bar = 1 + Math.floor(rnd() * 3.4); c.fillRect(x, y + 6, bar, 46); x += bar + 1 + Math.floor(rnd() * 3); }
  });
  const head = (under: string, small: string) => { add(26); mid('PAID 2027', 34, '700', 3); mid(under, 15); mid(small, 15, '700'); add(8); };
  return { lines, add, row, mid, rule, bars, head };
}
const serial = (n: number) => `#${String(n % 1_000_000).padStart(6, '0')}`;

export async function draw(wish: Wish, fonts: Fonts, scale: number, today: Date, lang: HomeLang, stamped = true): Promise<HTMLCanvasElement> {
  const t = PAPER[lang], name = wish.name.toLocaleUpperCase(lang), text = Object.values(t).join('') + name + day(wish.due, lang);
  await Promise.all([document.fonts.load(`700 20px ${fonts.mono}`, text), document.fonts.load(`400 20px ${fonts.mono}`, text), document.fonts.load(`400 40px ${fonts.stamp}`)]);
  const n = seed(`${wish.name}${wish.minor}${wish.due}`);
  const rnd = random(n);
  const { lines, add, row, mid, rule, bars, head } = roll(fonts, rnd, lang === 'ar' || lang === 'ur');
  const p = plan(wish.minor, weeksUntil(wish.due, today));
  const total = money(wish.minor, wish.currency, lang);
  const picture = wish.picture ? await load(wish.picture).catch(() => null) : null;

  head(t.under, t.plan);
  row(day(wish.due, lang), `${String(9 + (n % 11)).padStart(2, '0')}:${String((n >>> 8) % 60).padStart(2, '0')}`);
  row(t.number, wish.id === 'sample' ? t.sample : serial(n));
  rule();
  if (picture) {
    const w = W - PAD * 2;
    const h = (w * picture.height) / picture.width;
    add(h + 12, (c, y) => { c.save(); c.imageSmoothingEnabled = false; c.drawImage(picture, PAD, y + 4, w, h); c.restore(); });
  }
  for (const l of wrap(name, BOLD_COLS, 4)) row(l, '', 18, '700');
  if (wish.store) row(t.seen.replace('{}', wish.store).slice(0, COLS + 8));
  row('1 x', total);
  rule();
  row(t.total, total, total.length > 13 ? 22 : 27, '700');
  row(t.paid, total);
  row(t.owed, money(0, wish.currency, lang));
  rule();
  mid(t.how, 15, '700', 1);
  const even = p.last === p.weekly;
  row(t.week.replace('{}', String(even ? p.count : p.count - 1)), money(p.weekly, wish.currency, lang), 20, '700');
  if (!even) row(t.last, money(p.last, wish.currency, lang));
  rule();
  bars();
  mid(wish.due.slice(0, 4) > String(today.getFullYear()) ? t.bye : t.earlier, 15);
  if (SITE) mid(SITE, 15);
  add(stamped ? 148 : 30); // room for the stamp
  return press(lines, fonts, scale, rnd, stamped ? wish.due.slice(0, 4) : null);
}

// The receipt for a friend: names and wishes, no prices. It is printed at midnight on 1 January.
export async function drawGift(g: Gift, fonts: Fonts, scale: number): Promise<HTMLCanvasElement> {
  const t = SLIP[g.lang], up = (s: string) => s.toLocaleUpperCase(g.lang);
  const text = Object.values(t).join('') + up([g.to, g.from, ...g.wishes].join('')); // so that the letters of every language are loaded before the print
  await Promise.all([document.fonts.load(`700 20px ${fonts.mono}`, text), document.fonts.load(`400 20px ${fonts.mono}`, text), document.fonts.load(`400 40px ${fonts.stamp}`)]);
  const n = seed([g.to, g.from, ...g.wishes].join('|')), rnd = random(n);
  const { lines, add, row, mid, rule, head } = roll(fonts, rnd);
  head(t.under, t.small);
  row(t.day, '00:00');
  row(t.number, serial(n));
  rule();
  row(t.to, up(g.to), 20, '700');
  rule();
  for (const w of g.wishes) wrap(up(w), BOLD_COLS - 4, 3).forEach((l, i) => row(`${i ? '   ' : '1 x'} ${l}`, '', 18, '700'));
  rule();
  row(t.total, t.paid, 27, '700');
  row(t.owed, t.none);
  if (g.from) row(t.from, up(g.from));
  rule();
  // A picture in a story carries no link, so the paper carries one itself.
  add(128, (c, y) => {
    QR.forEach((r, j) => [...r].forEach((on, i) => { if (on === '1') c.fillRect(PAD + 2 + i * 4, y + 12 + j * 4, 4, 4); }));
    c.textAlign = 'left'; c.font = `700 17px ${fonts.mono}`; c.fillText(t.scan, PAD + 120, y + 46); c.fillText(t.scan2, PAD + 120, y + 69);
    c.font = `400 15px ${fonts.mono}`; c.fillText('paid2027.com/for', PAD + 120, y + 96);
  });
  rule();
  mid(t.bye, 15);
  add(148); // room for the stamp
  return press(lines, fonts, scale, rnd, '2027');
}

// The receipt of a mother: her lines, how often, and nothing to pay. The stamp has its own words.
export type MumPaper = { lang: HomeLang; title: string; lines: string[]; often: number[]; thanks: string };
export async function drawMum(m: MumPaper, fonts: Fonts, scale: number): Promise<HTMLCanvasElement> {
  const t = MUM[m.lang], up = (s: string) => s.toLocaleUpperCase(m.lang), rtl = m.lang === 'ar' || m.lang === 'ur';
  const text = [m.title, t.under, ...m.lines, t.total, m.thanks, t.zero, ...t.stamp].map(up).join('') + t.zero;
  await Promise.all([document.fonts.load(`700 20px ${fonts.mono}`, text), document.fonts.load(`400 20px ${fonts.mono}`, text), document.fonts.load(`400 40px ${fonts.stamp}`)]);
  const rnd = random(seed([m.title, ...m.lines].join('|'))), { lines, add, row, mid, rule } = roll(fonts, rnd, rtl);
  add(24); mid(up(m.title), 38, '700', 1); mid(t.under, 15); add(4);
  rule();
  m.lines.forEach((l, i) => { if (!l) return; row(up(l), '', 20, '700'); row(times(m.often[i] ?? 1, t.mark) + (rtl ? ' ×' : ' x'), t.zero, 19); add(7); });
  rule();
  row(t.total, t.zero, 29, '700');
  rule();
  if (m.thanks) mid(up(m.thanks), 16, '700');
  mid(mumShort(m.lang), 15);
  add(152); // room for the stamp
  return press(lines, fonts, scale, rnd, null, false, wordStamp(fonts, t.stamp, rnd));
}

// A receipt of the printable kit: one wish, one picture, no price. Without a wish it stays blank, to be filled in by hand.
export async function drawKit(wish: { name: string; due: string; picture: HTMLCanvasElement } | null, lang: HomeLang, w: { done: string; none: string }, fonts: Fonts, scale: number): Promise<HTMLCanvasElement> {
  const t = PAPER[lang], name = (wish?.name ?? '').toLocaleUpperCase(lang), flip = lang === 'ar';
  const text = Object.values(t).join('') + w.done + w.none + name;
  await Promise.all([document.fonts.load(`700 20px ${fonts.mono}`, text), document.fonts.load(`400 20px ${fonts.mono}`, text), document.fonts.load(`400 40px ${fonts.stamp}`)]);
  const n = seed(wish ? wish.name + wish.due : lang), rnd = random(n);
  const { lines, add, row, mid, rule, bars, head } = roll(fonts, rnd, flip);
  const room = W - PAD * 2, high = wish ? (room * wish.picture.height) / wish.picture.width : 184;
  head(t.under, t.plan);
  if (wish) row(day(wish.due, lang), `${String(9 + (n % 11)).padStart(2, '0')}:${String((n >>> 8) % 60).padStart(2, '0')}`); else row('___ / ___ / 2027');
  row(t.number, serial(n));
  rule();
  add(high + 12, (c, y) => {
    c.save();
    if (wish) { c.imageSmoothingEnabled = false; c.drawImage(wish.picture, PAD, y + 4, room, high); } else { c.setLineDash([6, 6]); c.strokeStyle = '#9aa0a4'; c.strokeRect(PAD, y + 4, room, high); }
    c.restore();
  });
  if (wish) for (const l of wrap(name, BOLD_COLS, 3)) row(l, '', 18, '700');
  else for (let i = 0; i < 2; i++) add(38, (c, y) => c.fillRect(PAD, y + 34, room, 1.4));
  rule();
  row(t.total, w.done, 27, '700');
  row(t.owed, w.none);
  rule();
  bars();
  mid(t.bye, 15);
  mid(SITE, 15);
  add(148); // room for the stamp
  return press(lines, fonts, scale, rnd, '2027', true);
}

function press(lines: [number, Line][], fonts: Fonts, scale: number, rnd: () => number, year: string | null, clean = false, mark?: HTMLCanvasElement): HTMLCanvasElement {
  const H = Math.ceil(lines.reduce((s, [h]) => s + h, 0));
  const canvas = document.createElement('canvas');
  canvas.width = W * scale; canvas.height = H * scale;
  const c = canvas.getContext('2d')!;
  c.scale(scale, scale);
  // Paper with a torn foot.
  c.fillStyle = '#fbfbf8';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H - 7);
  for (let i = 0, k = 38; i < k; i++) c.lineTo(W - ((i + 0.5) * W) / k, H - (i % 2 ? 7 : 0));
  c.lineTo(0, H - 7); c.closePath(); c.fill(); c.clip();
  c.fillStyle = INK; c.textBaseline = 'alphabetic';
  let y = 0;
  for (const [h, f] of lines) { c.fillStyle = INK; f(c, y); y += h; }
  // A tired print head: faint bands across the paper. A real printer adds its own.
  c.globalCompositeOperation = 'screen';
  for (let b = 0; b < H && !clean; b += 3 + rnd() * 9) { c.fillStyle = `rgba(255,255,255,${0.04 + rnd() * 0.17})`; c.fillRect(0, b, W, 1 + rnd() * 2); }
  c.globalCompositeOperation = 'multiply';
  if (year) c.drawImage(stamp(fonts, year, rnd), W / 2 - 112, H - 158, 238, 150);
  if (mark) c.drawImage(mark, W / 2 - 165, H - 158, 330, 158.4);
  return canvas;
}

function stamp(fonts: Fonts, year: string, rnd: () => number): HTMLCanvasElement {
  const s = document.createElement('canvas');
  s.width = 760; s.height = 480;
  const c = s.getContext('2d')!;
  c.translate(380, 240); c.rotate(-0.2); c.globalAlpha = 0.9;
  c.strokeStyle = c.fillStyle = RED; c.textAlign = 'center';
  c.lineWidth = 15; c.beginPath(); c.roundRect(-290, -128, 580, 256, 26); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.roundRect(-268, -106, 536, 212, 14); c.stroke();
  c.font = `400 168px ${fonts.stamp}`; c.fillText('PAID', 0, 40);
  c.font = `400 54px ${fonts.stamp}`; c.letterSpacing = '26px'; c.fillText(year, 13, 92);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { c.globalAlpha = 0.25 + rnd() * 0.7; c.beginPath(); c.arc(-320 + rnd() * 640, -160 + rnd() * 320, 0.6 + rnd() * 3.4, 0, 7); c.fill(); }
  return s;
}

// The red stamp with one or two words of its own. The stencil letters exist for plain Latin; the other scripts use the printer's letters.
function wordStamp(fonts: Fonts, words: string[], rnd: () => number): HTMLCanvasElement {
  const s = document.createElement('canvas'); s.width = 1000; s.height = 480;
  const c = s.getContext('2d')!, plain = /^[A-Z ÖÃÇ]+$/.test(words.join('')), font = (z: number) => `${plain ? 400 : 700} ${z}px ${plain ? fonts.stamp : fonts.mono}`;
  c.translate(500, 240); c.rotate(-0.1); c.globalAlpha = 0.9; c.strokeStyle = c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle';
  let z = words.length > 1 ? 128 : 170; c.font = font(z);
  const wide = () => Math.max(...words.map((w) => c.measureText(w).width)); let w = wide();
  if (w > 800) { z *= 800 / w; c.font = font(z); w = wide(); }
  const h = z * 1.08 * words.length + 70;
  c.lineWidth = 15; c.beginPath(); c.roundRect(-w / 2 - 50, -h / 2, w + 100, h, 26); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.roundRect(-w / 2 - 28, -h / 2 + 22, w + 56, h - 44, 14); c.stroke();
  words.forEach((t, i) => { const m = c.measureText(t); c.fillText(t, 0, (i - (words.length - 1) / 2) * z * 1.08 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); });
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1100; i++) { c.globalAlpha = 0.25 + rnd() * 0.7; c.beginPath(); c.arc(-440 + rnd() * 880, -170 + rnd() * 340, 0.6 + rnd() * 3.4, 0, 7); c.fill(); }
  return s;
}

export function load(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture')); i.src = src; });
}

export function wallpaper(receipt: HTMLCanvasElement): HTMLCanvasElement {
  const s = document.createElement('canvas');
  s.width = 1290; s.height = 2796;
  const c = s.getContext('2d')!;
  c.fillStyle = '#c9cdd0'; c.fillRect(0, 0, s.width, s.height);
  // The clock stays free at the top, the buttons at the bottom.
  const k = Math.min(900 / receipt.width, 1840 / receipt.height);
  const w = receipt.width * k, h = receipt.height * k;
  c.translate(645, 1610); c.rotate(-0.035);
  c.shadowColor = 'rgba(20,24,28,.35)'; c.shadowBlur = 60; c.shadowOffsetY = 26;
  c.drawImage(receipt, -w / 2, -h / 2, w, h);
  return s;
}

export const png = (c: HTMLCanvasElement): Promise<Blob> => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png'));
