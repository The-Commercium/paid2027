// Instagram, Pinterest and Chrome show the page in their own browser on an iPhone, where Apple draws no app banner.
// The app bar that all Commercium sites share fills that gap. It decides by itself who sees it.
export function addBar(data: Record<string, string>) {
  if (document.querySelector('script[src="/appbar.js"]')) return;
  const s = document.createElement('script');
  for (const [name, value] of Object.entries(data)) s.setAttribute(name, value);
  s.src = '/appbar.js';
  document.body.append(s);
}
