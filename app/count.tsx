'use client';
import { useEffect } from 'react';

const tick = (event: string, lang: string) => { try { navigator.sendBeacon('/api/tick', `${event} ${lang}`); } catch { /* counting is optional */ } };
export function Seen({ event, lang }: { event: string; lang: string }) { useEffect(() => tick(event, lang), [event, lang]); return null; }
export function Counted({ event, lang, children, ...rest }: { event: string; lang: string } & React.ComponentProps<'a'>) { return <a {...rest} onClick={() => tick(event, lang)}>{children}</a>; }
