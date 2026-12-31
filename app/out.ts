import { HOME, type HomeLang } from '@/lib/home';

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

export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
