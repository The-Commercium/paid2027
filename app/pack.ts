import { PDFDocument } from 'pdf-lib';
import { zipSync } from 'fflate';
import type { HomeLang } from '@/lib/home';
import type { Wish } from '@/lib/plan';
import { draw, png, wallpaper, type Fonts } from './receipt';

const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
const file = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'receipt';

// Receipts at their real width, 80 mm, side by side with room for scissors.
async function sheet(pictures: { data: Uint8Array; ratio: number }[], width: number, height: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle('Paid 2027 receipts');
  const w = 226.8, gap = 16;
  const across = Math.floor((width - gap) / (w + gap));
  const left = (width - across * w - (across - 1) * gap) / 2;
  for (let i = 0; i < pictures.length; i += across) {
    const page = pdf.addPage([width, height]);
    for (const [k, p] of pictures.slice(i, i + across).entries()) {
      const image = await pdf.embedPng(p.data);
      const fit = Math.min(1, (height - 2 * 24) / (w * p.ratio));
      page.drawImage(image, { x: left + k * (w + gap) + (w - w * fit) / 2, y: height - 24 - w * p.ratio * fit, width: w * fit, height: w * p.ratio * fit });
    }
  }
  return pdf.save();
}

export async function pack(wishes: Wish[], fonts: Fonts, today: Date, lang: HomeLang): Promise<Blob> {
  const out: Record<string, Uint8Array> = {};
  const pictures: { data: Uint8Array; ratio: number }[] = [];
  for (const [i, w] of wishes.entries()) {
    const c = await draw(w, fonts, 3, today, lang);
    const data = await bytes(await png(c));
    const name = `${String(i + 1).padStart(2, '0')}-${file(w.name)}`;
    pictures.push({ data, ratio: c.height / c.width });
    out[`receipts/${name}.png`] = data;
    out[`wallpapers/${name}.png`] = await bytes(await png(wallpaper(c)));
  }
  out['print-a4.pdf'] = await sheet(pictures, 595.28, 841.89);
  out['print-letter.pdf'] = await sheet(pictures, 612, 792);
  return new Blob([zipSync(out, { level: 0 }) as Uint8Array<ArrayBuffer>], { type: 'application/zip' });
}
