// Turns a picture into thermal print: black dots or bare paper, nothing between. Atkinson dithering.
export function dither(rgba: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
  const n = width * height;
  const g = new Float32Array(n);
  const count = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3]! / 255;
    const y = (0.299 * rgba[i * 4]! + 0.587 * rgba[i * 4 + 1]! + 0.114 * rgba[i * 4 + 2]!) * a + 255 * (1 - a);
    g[i] = y;
    count[Math.round(y)]!++;
  }
  // Stretch the tones first, or a pale product photo prints as an empty square.
  let lo = 0, hi = 255;
  for (let c = 0; lo < 255 && (c += count[lo]!) < n * 0.01; lo++);
  for (let c = 0; hi > 0 && (c += count[hi]!) < n * 0.01; hi--);
  const span = Math.max(48, hi - lo);
  for (let i = 0; i < n; i++) g[i] = Math.min(255, Math.max(0, ((g[i]! - lo) / span) * 255));
  const out = new Uint8ClampedArray(n * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x;
    const on = g[i]! < 128;
    const e = (g[i]! - (on ? 0 : 255)) / 8;
    if (on) out[i * 4 + 3] = 255;
    if (x + 1 < width) g[i + 1]! += e;
    if (x + 2 < width) g[i + 2]! += e;
    if (y + 1 < height) { if (x > 0) g[i + width - 1]! += e; g[i + width]! += e; if (x + 1 < width) g[i + width + 1]! += e; }
    if (y + 2 < height) g[i + 2 * width]! += e;
  }
  return out;
}

// A steady number for each wish: the same wish always prints the same serial, bars and stamp.
export function seed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function random(from: number): () => number {
  let a = from;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// How many of the printer's letters a text is wide: Chinese, Japanese and Korean letters take two, marks on a letter take none.
const wide = (c: string) => (/\p{M}/u.test(c) ? 0 : /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uff60]|\p{Extended_Pictographic}/u.test(c) ? 2 : 1);
export const columns = (s: string): number => [...s].reduce((n, c) => n + wide(c), 0);
function head(s: string, width: number): string {
  let n = 0, out = '';
  for (const c of s) { n += wide(c); if (n > width) break; out += c; }
  return out;
}
export function wrap(s: string, width: number, lines: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of s.replace(/\s+/g, ' ').trim().split(' ')) {
    let w = word;
    while (columns(w) > width) { if (line) { out.push(line); line = ''; } const h = head(w, width); out.push(h); w = w.slice(h.length); }
    if (!line) line = w; else if (columns(line) + 1 + columns(w) <= width) line += ` ${w}`; else { out.push(line); line = w; }
  }
  if (line) out.push(line);
  if (out.length > lines) { out.length = lines; out[lines - 1] = `${head(out[lines - 1]!, width - 3).trimEnd()}...`; }
  return out;
}
