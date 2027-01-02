'use client';
import { useEffect } from 'react';
import { from } from '@/lib/from';
import { addBar } from './bar';

const query = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
const BY = ['ad', 'kit'].filter((w) => query?.has(w)).slice(0, 1).map((w) => ` ${w}`).join(''); // one of our own advertisements or the printable kit brought this visit
const send = (line: string) => { try { navigator.sendBeacon('/api/tick', line); } catch { /* counting is optional */ } };
export const tick = (event: string, lang: string) => send(`${event} ${lang}${BY}`);

let told = false;
// Once for each page that is opened: which kind of site the visit came from.
export function came(lang: string) {
  if (told) return;
  told = true;
  const site = from(document.referrer, location.hostname, navigator.userAgent);
  if (site) send(`from ${lang} ${site}`);
}

export function Seen({ event, lang, bar }: { event: string; lang: string; bar: Record<string, string> }) { useEffect(() => { tick(event, lang); came(lang); addBar(bar); }, [event, lang, bar]); return null; }
export function Counted({ event, lang, children, ...rest }: { event: string; lang: string } & React.ComponentProps<'a'>) { return <a {...rest} onClick={() => tick(event, lang)}>{children}</a>; }
