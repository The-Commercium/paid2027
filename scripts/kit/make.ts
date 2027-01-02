// Makes the printable kit in a browser that has the site open, because the site's own code draws the receipts.
// make(lang, photos) gives back the PDF, a picture of its first page, a tall cover and a wide one. See scripts/kit/README.md.
import { concatTransformationMatrix, drawObject, PDFDocument, PDFHexString, PDFName, PDFString, popGraphicsState, pushGraphicsState, type PDFPage } from 'pdf-lib';
import { drawKit, load, type Fonts } from '@/app/receipt';
import { KIT, LOCKS, prints, type KitLang } from '@/lib/kit';
import { MORE } from '@/lib/more';
import { dither } from '@/lib/print';

// https://paid2027.com/?kit, 25 by 25, one word for each row in base 36
const QR = 'jtksf a68g1 elaal ekvvh ek5st a7hoh jvfy7 1yio etuv0 cwwf6 8qi4r c8dz5 152bb jop4a beurf aq581 em0vo 2m8o jtqaf a6nmj el2wk ek6hr ejzt9 a5omx jw0ov'.split(' ').map((r) => parseInt(r, 36).toString(2).padStart(25, '0'));
const A4 = [595.28, 841.89] as const, WIDE = 172, GAP = 12, TOP = 22, CELL = (A4[1] - 2 * TOP - GAP) / 2, LEFT = (A4[0] - 3 * WIDE - 2 * GAP) / 2;
const paper = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })!] as const; };

// A corner shop, drawn by hand.
function shop(): HTMLCanvasElement {
  const [c, x] = paper(656, 366), box = (f: string, ...r: [number, number, number, number]) => { x.fillStyle = f; x.fillRect(...r); };
  box('#fff', 0, 0, 656, 366); box('#1b1b1b', 60, 336, 536, 6); box('#1b1b1b', 118, 30, 420, 308); box('#ececec', 126, 38, 404, 298); box('#1b1b1b', 126, 38, 404, 58);
  for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#fff' : '#1b1b1b'; x.fillRect(100 + i * 50.6, 96, 50.6, 56); x.beginPath(); x.arc(125.3 + i * 50.6, 152, 25.3, 0, Math.PI); x.fill(); x.strokeStyle = '#1b1b1b'; x.lineWidth = 3; x.stroke(); }
  box('#1b1b1b', 146, 196, 214, 112); box('#c4c4c4', 156, 206, 194, 92); box('#1b1b1b', 249, 206, 7, 92);
  for (const [px, r] of [[184, 15], [222, 22], [288, 24], [328, 14]] as const) { x.fillStyle = '#3a3a3a'; x.beginPath(); x.arc(px, 298 - r, r, 0, 7); x.fill(); box('#3a3a3a', px - 5, 298 - r * 2 - 12, 10, 16); }
  box('#1b1b1b', 394, 196, 110, 140); box('#d6d6d6', 410, 212, 78, 76); box('#fff', 424, 232, 50, 26); x.strokeStyle = '#1b1b1b'; x.lineWidth = 3; x.strokeRect(424, 232, 50, 26); box('#fff', 486, 296, 8, 20);
  for (const px of [78, 578]) { box('#2a2a2a', px - 20, 296, 40, 42); x.fillStyle = '#555'; for (const [dx, dy, r] of [[0, -42, 30], [-18, -22, 22], [18, -22, 22]] as const) { x.beginPath(); x.arc(px + dx, 296 + dy, r, 0, 7); x.fill(); } }
  return c;
}

async function toPrint(src: HTMLImageElement | HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const w = 328, h = Math.round((w * src.height) / src.width), [c, x] = paper(w, h);
  x.drawImage(src, 0, 0, w, h);
  const px = x.getImageData(0, 0, w, h);
  px.data.set(dither(px.data, w, h)); x.putImageData(px, 0, 0);
  return c;
}

const spot = (i: number) => [LEFT + (i % 3) * (WIDE + GAP), TOP + Math.floor(i / 3) * (CELL + GAP)] as const;
const size = (c: HTMLCanvasElement) => { const k = Math.min(1, CELL / ((WIDE * c.height) / c.width)); return [WIDE * k, ((WIDE * c.height) / c.width) * k] as const; };
const jpeg = (c: HTMLCanvasElement, q: number) => c.toDataURL('image/jpeg', q).split(',')[1]!;
// The torn foot stands on white, and a thin line shows where to cut.
function flat(r: HTMLCanvasElement): HTMLCanvasElement {
  const [c, x] = paper(r.width, r.height);
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(r, 0, 0);
  x.strokeStyle = '#b9bec1'; x.lineWidth = 2; x.setLineDash([8, 7]); x.strokeRect(1, 1, c.width - 2, c.height - 16);
  return c;
}
// Black letters, grey edges and one red stamp need sixteen colours and no more. That prints sharper than a JPEG and is a third of its size.
const STEPS = 8, mix = (from: number[], k: number) => from.map((v) => Math.round(v + (255 - v) * k));
const PALETTE = [...Array.from({ length: STEPS }, (_, i) => mix([28, 30, 33], i / (STEPS - 1))), ...Array.from({ length: STEPS }, (_, i) => mix([210, 31, 43], i / (STEPS - 1)))];
function stick(pdf: PDFDocument, page: PDFPage, c: HTMLCanvasElement, name: string, x: number, y: number, w: number, h: number) {
  const px = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, across = Math.ceil(c.width / 2), out = new Uint8Array(across * c.height);
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    const k = (j * c.width + i) * 4, [r, g, b] = [px[k]!, px[k + 1]!, px[k + 2]!], red = r - (g + b) / 2 > 26;
    const level = Math.max(0, Math.min(STEPS - 1, Math.round(((g - (red ? 31 : 30)) / (red ? 218 : 219)) * (STEPS - 1)))) + (red ? STEPS : 0);
    out[j * across + (i >> 1)]! |= i % 2 ? level : level << 4;
  }
  const hex = PALETTE.flat().map((v) => v.toString(16).padStart(2, '0')).join('');
  const image = pdf.context.flateStream(out, { Type: 'XObject', Subtype: 'Image', Width: c.width, Height: c.height, BitsPerComponent: 4, ColorSpace: ['Indexed', 'DeviceRGB', PALETTE.length - 1, PDFHexString.of(hex)] });
  page.node.setXObject(PDFName.of(name), pdf.context.register(image));
  page.pushOperators(pushGraphicsState(), concatTransformationMatrix(w, 0, 0, h, x, y), drawObject(name), popGraphicsState());
}
function lines(x: CanvasRenderingContext2D, text: string, most: number): string[] {
  const parts = /[\u3000-\u9fff\u0e00-\u0e7f]/.test(text) ? [...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text)].map((s) => s.segment) : text.split(/(?<= )/), out = [''];
  for (const p of parts) { const now = out[out.length - 1]!; if (now && x.measureText((now + p).trimEnd()).width > most) out.push(p); else out[out.length - 1] = now + p; }
  return out.map((s) => s.trim());
}
const code = (x: CanvasRenderingContext2D, left: number, top: number, dot: number) => QR.forEach((r, j) => [...r].forEach((on, i) => { if (on === '1') x.fillRect(left + i * dot, top + j * dot, dot, dot); }));

// The foot of the last page: how to get a receipt with your own photo.
function panel(lang: KitLang, fonts: Fonts): HTMLCanvasElement {
  const [c, x] = paper(1080, 480), w = KIT[lang], rtl = lang === 'ar', from = rtl ? 640 : 440;
  x.fillStyle = '#23272b'; x.beginPath(); x.roundRect(0, 0, 1080, 480, 28); x.fill();
  x.fillStyle = '#fff'; x.fillRect(rtl ? 690 : 50, 70, 340, 340); x.fillStyle = '#000'; code(x, (rtl ? 690 : 50) + 32, 102, 11);
  x.fillStyle = '#f1f3f3'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; x.font = `700 42px ${fonts.mono}`;
  let y = 120;
  for (const l of lines(x, w.scan, 590)) { x.fillText(l, from, y, 590); y += 54; }
  x.font = `400 27px ${fonts.mono}`; y += 10;
  for (const l of lines(x, w.photo, 590)) { x.fillText(l, from, y, 590); y += 38; }
  x.fillStyle = '#ff8a8f'; x.font = `700 46px ${fonts.mono}`; x.fillText('paid2027.com', from, 424, 590);
  return c;
}

const COLOUR = ['#efc4b6', '#b9c7ad', '#f2d79a', '#b5cbdc'];
function cover(lang: KitLang, all: HTMLCanvasElement[], fonts: Fonts, W: number, H: number, n: number): HTMLCanvasElement {
  const [c, x] = paper(W, H), wide = W > H, [name = '', sub = ''] = KIT[lang].title.split(/\s*[:：]\s*/), rtl = lang === 'ar';
  x.fillStyle = COLOUR[n % COLOUR.length]!; x.fillRect(0, 0, W, H);
  const put = (r: HTMLCanvasElement, mid: number, top: number, w: number, turn: number) => {
    const h = (w * r.height) / r.width;
    x.save(); x.translate(mid, top + h / 2); x.rotate(turn); x.shadowColor = 'rgba(30,24,20,.34)'; x.shadowBlur = 26; x.shadowOffsetY = 12; x.drawImage(r, -w / 2, -h / 2, w, h); x.restore();
    x.fillStyle = '#d21f2b'; x.beginPath(); x.arc(mid, top + 16, 9, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(mid - 3, top + 13, 3, 0, 7); x.fill(); // a pin
  };
  const row = (from: number, list: number[], w: number, tops: number[], step: number) => list.forEach((i, k) => put(all[i]!, from + k * step, tops[k]!, w, [-.045, .02, .05][k % 3]!));
  if (wide) row(690, [0, 1, 4], 236, [46, 26, 58], 196);
  else { row(190, [6, 8, 13], 300, [1128, 1146, 1120], 310); row(186, [0, 1, 4], 306, [392, 372, 400], 314); }
  const size = wide ? 56 : 74, most = wide ? 500 : W - 110, left = wide ? 50 : 55;
  x.fillStyle = '#1d2023'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; x.font = `700 ${size}px ${fonts.mono}`; x.letterSpacing = /[\u0600-\u9fff\u0e00-\u0e7f]/.test(name) ? '0px' : `${-size * .04}px`;
  let y = wide ? 130 : 112;
  for (const l of lines(x, name, most)) { x.fillText(l, rtl ? left + most : left, y, most); y += size * 1.12; }
  x.letterSpacing = '0px'; x.font = `400 ${wide ? 30 : 36}px ${fonts.mono}`;
  for (const l of lines(x, sub, most)) { x.fillText(l, rtl ? left + most : left, y + 4, most); y += 42; }
  const band = wide ? 70 : 92;
  x.fillStyle = '#23272b'; x.fillRect(0, H - band, W, band); x.fillStyle = '#fff'; x.direction = 'ltr'; x.textAlign = 'center'; x.font = `700 ${wide ? 32 : 42}px ${fonts.mono}`; x.fillText('paid2027.com/kit', W / 2, H - band / 2 + 13);
  return c;
}

// A lock screen: the clock stays free at the top, the buttons at the bottom.
function lock(r: HTMLCanvasElement, colour: string, w: number): HTMLCanvasElement {
  const [c, x] = paper(w, Math.round((w * 2340) / 1080)), k = w / 1080, s = Math.min(760 / r.width, 1480 / r.height);
  x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); x.imageSmoothingQuality = 'high';
  x.translate(540, 1370); x.rotate(-.035); x.shadowColor = 'rgba(16,18,20,.42)'; x.shadowBlur = 54 * k; x.shadowOffsetY = 22 * k;
  x.drawImage(r, (-r.width * s) / 2, (-r.height * s) / 2, r.width * s, r.height * s);
  return c;
}

// The same lock screen on a phone, with the clock the phone puts there.
function phone(x: CanvasRenderingContext2D, screen: HTMLCanvasElement, lang: KitLang, mid: number, top: number, w: number, turn: number) {
  const h = (w * screen.height) / screen.width, k = w / 1080, edge = 30 * k, day = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-TW' : lang === 'ar' ? 'ar-u-nu-latn' : lang, { weekday: 'long', day: 'numeric', month: 'long', calendar: 'gregory' }).format(new Date(2027, 0, 9));
  x.save(); x.translate(mid, top + h / 2); x.rotate(turn);
  x.shadowColor = 'rgba(16,18,20,.45)'; x.shadowBlur = 40; x.shadowOffsetY = 20; x.fillStyle = '#0c0e10'; x.beginPath(); x.roundRect(-w / 2 - edge, -h / 2 - edge, w + 2 * edge, h + 2 * edge, 150 * k); x.fill(); x.shadowColor = 'transparent';
  x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 124 * k); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(screen, -w / 2, -h / 2, w, h);
  x.fillStyle = '#0c0e10'; x.beginPath(); x.roundRect(-160 * k, -h / 2 + 34 * k, 320 * k, 92 * k, 46 * k); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.direction = lang === 'ar' ? 'rtl' : 'ltr'; x.font = `500 ${52 * k}px -apple-system, "Helvetica Neue", sans-serif`; x.fillText(day, 0, -h / 2 + 268 * k);
  x.direction = 'ltr'; x.font = `600 ${236 * k}px -apple-system, "Helvetica Neue", sans-serif`; x.fillText('9:41', 0, -h / 2 + 490 * k); x.restore();
}
const GROUND = ['#e9dfcf', '#d7e0d0', '#e7d3cb', '#cfdbe4'];
// A picture of the wallpaper page, or a pin for one wallpaper: the words people search for, the phone, the address.
function poster(lang: KitLang, screens: HTMLCanvasElement[], fonts: Fonts, W: number, H: number, n: number): HTMLCanvasElement {
  const [c, x] = paper(W, H), wide = W > H, rtl = lang === 'ar', [name = '', sub = ''] = MORE[lang].wall[0].split(/\s*[:：]\s*/), [a, b, d] = screens;
  x.fillStyle = GROUND[n % GROUND.length]!; x.fillRect(0, 0, W, H);
  if (wide) { phone(x, b!, lang, 690, 96, 250, -.1); phone(x, d!, lang, 1060, 96, 250, .1); phone(x, a!, lang, 875, 40, 290, 0); }
  else if (d) { phone(x, b!, lang, 215, 450, 390, -.11); phone(x, d, lang, 785, 450, 390, .11); phone(x, a!, lang, 500, 384, 446, 0); }
  else phone(x, a!, lang, 500, 340, 466, 0);
  const size = wide ? 50 : 70, most = wide ? 470 : W - 110, left = wide ? 46 : 55, plain = /[\u0600-\u9fff\u0e00-\u0e7f\uac00-\ud7af]/.test(name);
  x.fillStyle = '#1d2023'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = wide ? (rtl ? 'right' : 'left') : 'center'; x.font = `700 ${size}px ${fonts.mono}`; x.letterSpacing = plain ? '0px' : `${-size * .04}px`;
  const at = wide ? (rtl ? left + most : left) : W / 2;
  let y = wide ? 130 : 110;
  for (const l of lines(x, name, most)) { x.fillText(l, at, y, most); y += size * 1.12; }
  x.letterSpacing = '0px'; x.font = `400 ${wide ? 29 : 36}px ${fonts.mono}`;
  for (const l of lines(x, sub, most)) { x.fillText(l, at, y + 2, most); y += 42; }
  const band = wide ? 70 : 92;
  x.fillStyle = '#23272b'; x.fillRect(0, H - band, W, band); x.fillStyle = '#fff'; x.direction = 'ltr'; x.textAlign = 'center'; x.font = `700 ${wide ? 32 : 42}px ${fonts.mono}`; x.fillText('paid2027.com', W / 2, H - band / 2 + 13);
  return c;
}

const ready = new Map<string, HTMLCanvasElement>();
async function make(lang: KitLang, photos: Record<string, string>, n: number) {
  const s = getComputedStyle(document.documentElement), fonts = { mono: s.getPropertyValue('--font-mono'), stamp: s.getPropertyValue('--font-stamp') };
  for (const [id, src] of Object.entries(photos)) if (!ready.has(id)) ready.set(id, await toPrint(await load(src)));
  if (!ready.has('shop')) ready.set('shop', await toPrint(shop()));
  await document.fonts.load(`700 40px ${fonts.mono}`, Object.values(KIT[lang]).join(''));
  const all: HTMLCanvasElement[] = [];
  for (const p of prints(lang)) all.push(await drawKit({ ...p, picture: ready.get(p.id)! }, lang, KIT[lang], fonts, 2));
  const pdf = await PDFDocument.create();
  pdf.setTitle(KIT[lang].title); pdf.setAuthor('Paid 2027'); pdf.setSubject(KIT[lang].about); pdf.setLanguage(lang); pdf.setCreator('paid2027.com'); pdf.setProducer('paid2027.com');
  const link = (page: PDFPage, ...areas: number[][]) => page.node.set(PDFName.of('Annots'), pdf.context.obj(areas.map((Rect) => pdf.context.register(pdf.context.obj({ Type: 'Annot', Subtype: 'Link', Rect, Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(`https://paid2027.com${lang === 'en' ? '/' : `/${lang}`}?kit`) } })))));
  const place = (page: PDFPage, r: HTMLCanvasElement, i: number) => {
    const [x, y] = spot(i), [w, h] = size(r), at = [x + (WIDE - w) / 2, A4[1] - y - h] as const;
    stick(pdf, page, flat(r), `R${i}`, at[0], at[1], w, h);
    return [at[0], at[1], at[0] + w, at[1] + h];
  };
  for (let i = 0; i < all.length; i += 6) { const page = pdf.addPage([...A4]), areas = []; for (let k = 0; k < 6; k++) areas.push(place(page, all[i + k]!, k)); link(page, ...areas); }
  const last = pdf.addPage([...A4]), blank = await drawKit(null, lang, KIT[lang], fonts, 2), foot = panel(lang, fonts);
  for (let k = 0; k < 3; k++) place(last, blank, k);
  const wide = 3 * WIDE + 2 * GAP, high = (wide * foot.height) / foot.width, top = TOP + CELL + GAP * 3;
  last.drawImage(await pdf.embedPng(foot.toDataURL('image/png')), { x: LEFT, y: A4[1] - top - high, width: wide, height: high });
  link(last, [LEFT, A4[1] - top - high, LEFT + wide, A4[1] - top]);
  const [first, x] = paper(900, 1273), k = 900 / A4[0];
  x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 1273);
  all.slice(0, 6).forEach((r, i) => { const [a, b] = spot(i), [w, h] = size(r); x.drawImage(flat(r), (a + (WIDE - w) / 2) * k, b * k, w * k, h * k); });
  const ids: string[] = prints(lang).map((p) => p.id), names = Object.keys(LOCKS) as (keyof typeof LOCKS)[], of = (id: keyof typeof LOCKS, w: number) => lock(all[ids.indexOf(id)]!, LOCKS[id], w);
  const locks = Object.fromEntries(names.flatMap((id) => [[`lock-${id}`, jpeg(of(id, 1080), .82)], [`lock-${id}-small`, jpeg(of(id, 360), .8)], [`pin-${id}`, jpeg(poster(lang, [of(id, 720)], fonts, 1000, 1500, n + names.indexOf(id)), .84)]]));
  const three = (['home', 'jar', 'japan'] as const).map((id) => of(id, 720));
  return { ...locks, wall: jpeg(poster(lang, three, fonts, 1000, 1500, n), .84), 'wall-wide': jpeg(poster(lang, three, fonts, 1200, 630, n), .84), pdf: await pdf.saveAsBase64(), page: jpeg(first, .8), cover: jpeg(cover(lang, all, fonts, 1000, 1500, n), .84), wide: jpeg(cover(lang, all, fonts, 1200, 630, n), .84) };
}
Object.assign(window, { make });
