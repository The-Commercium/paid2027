import { HOME, type HomeLang } from '@/lib/home';
import { TAP } from '@/lib/tap';
import { addBar } from './bar';

// The ways out of the page: the App Store, which counts installs per campaign name (ct), and a file on the phone.
export const APP = (ct: string) => `https://apps.apple.com/app/apple-store/id6853074941?pt=128734729&ct=${ct}&mt=8`;

// The words and colours of the app bar.
export const barData = (lang: HomeLang, ct = 'bar') => ({ 'data-name': 'Paid 2027', 'data-icon': '/icon-180.png', 'data-ios': APP(`${ct}-${lang}`), 'data-sub-ios': HOME[lang].store, 'data-get': HOME[lang].go, 'data-bg': '#fbfbf7', 'data-ink': '#23272b', 'data-muted': '#5b6166', 'data-btn': '#d21f2b', 'data-btn-ink': '#ffffff' });
export const bar = (lang: HomeLang) => addBar(barData(lang));

// The browsers inside Instagram and the like cannot save a file, and an iPhone puts it into Files. There the picture covers the page, and a long press keeps it.
const HOLD = /iPhone|iPad|Instagram|Barcelona|FBA[NV]|FB_IAB|Pinterest|TikTok|musical_ly|Bytedance|Snapchat|Twitter|Line\/|KAKAOTALK|NAVER/i;
export function keep(picture: HTMLCanvasElement, name: string, lang: HomeLang) {
  if (!HOLD.test(navigator.userAgent)) { picture.toBlob((b) => b && save(b, name), 'image/png'); return; }
  const over = document.createElement('dialog'), how = document.createElement('p'), i = new Image(), done = document.createElement('button');
  over.className = 'hold'; how.textContent = i.alt = TAP[lang].hold; done.textContent = 'OK';
  i.src = picture.toDataURL('image/png');
  done.onclick = () => over.close(); over.onclose = () => over.remove();
  over.append(how, i, done); document.body.append(over); over.showModal();
}

export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
