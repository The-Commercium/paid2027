import { HOME, type HomeLang } from '@/lib/home';
import { TAP } from '@/lib/tap';

// The ways out of the page: the App Store, which counts installs per campaign name (ct), and a file on the phone.
export const APP = (ct: string) => `https://apps.apple.com/app/apple-store/id6853074941?pt=128734729&ct=${ct}&mt=8`;

// Instagram, Pinterest and Chrome show the page in their own browser on an iPhone, where Apple draws no app banner.
// The app bar that all Commercium sites share fills that gap. It decides by itself who sees it.
export function bar(lang: HomeLang) {
  if (document.querySelector('script[src="/appbar.js"]')) return;
  const s = document.createElement('script'), t = HOME[lang];
  Object.assign(s.dataset, { name: 'Paid 2027', icon: '/icon-180.png', ios: APP(`bar-${lang}`), subIos: t.store, get: t.go, bg: '#fbfbf7', ink: '#23272b', muted: '#5b6166', btn: '#d21f2b', btnInk: '#ffffff' });
  s.src = '/appbar.js';
  document.body.append(s);
}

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
