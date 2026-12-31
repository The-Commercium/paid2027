'use client';
// Print a receipt for somebody else. One person writes it, the link carries it, and the friend's till prints it.
import { useEffect, useRef, useState } from 'react';
import { isLang, LANGS, MOST, NAME, seal, tidy, unseal, WISH, type Gift, type Lang } from '@/lib/gift';
import { SAY } from '@/lib/words';
import { APP, save } from './out';
import { drawGift, png, type Fonts } from './receipt';

const fonts = (): Fonts => {
  const s = getComputedStyle(document.documentElement);
  return { mono: s.getPropertyValue('--mono'), stamp: s.getPropertyValue('--stamp') };
};

// A count without names: see app/api/tick.
const tick = (event: string, lang: Lang) => { try { navigator.sendBeacon('/api/tick', `${event} ${lang}`); } catch { /* counting is optional */ } };

export default function Friend({ opened = false }: { opened?: boolean }) {
  const [lang, setLang] = useState<Lang>('en');
  const [got, setGot] = useState<Gift | null>(null); // the receipt that came in the link
  const [read, setRead] = useState(!opened);
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [wishes, setWishes] = useState<string[]>(SAY.en.ideas);
  const [note, setNote] = useState('');
  const [sheet, setSheet] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const t = SAY[lang];
  const mine = tidy({ lang, to, from, wishes });
  const shown = got ?? mine ?? tidy({ lang, to: to.trim() || t.you, from, wishes: wishes.some((w) => w.trim()) ? wishes : t.ideas })!;
  const print = JSON.stringify(shown);

  useEffect(() => {
    const look = () => {
      const g = opened ? unseal(location.hash.slice(1)) : null;
      const l = g?.lang ?? navigator.languages.map((n) => n.slice(0, 2).toLowerCase()).find(isLang) ?? 'en';
      setGot(g); setLang(l); setWishes(SAY[l].ideas); setRead(true); tick(g ? 'open' : 'make', l);
    };
    look();
    setSheet(Boolean(navigator.share));
    addEventListener('hashchange', look);
    return () => removeEventListener('hashchange', look);
  }, [opened]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => {
    if (!read) return;
    let live = true;
    const g: Gift = JSON.parse(print);
    drawGift(g, fonts(), Math.min(3, Math.ceil(devicePixelRatio || 1) + 1)).then((c) => {
      if (!live || !slot.current) return;
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', [g.to, ...g.wishes].join('. '));
      slot.current.replaceChildren(c);
      slot.current.classList.toggle('feed', Boolean(got)); // the paper comes out once the picture is ready
    });
    return () => { live = false; };
  }, [print, read, got]);

  const line = (g: Gift) => `${t.text} ${location.origin}/open${lang === 'en' ? '' : `/${lang}`}#${seal(g)}`;
  async function send() {
    if (!mine) { setNote(t.need); return; }
    setNote('');
    if (!sheet) window.open(`https://wa.me/?text=${encodeURIComponent(line(mine))}`, '_blank', 'noopener');
    else try { await navigator.share({ text: line(mine) }); } catch { return; /* the sheet was closed */ }
    tick('sent', lang); setTo(''); setNote(t.sent);
  }
  async function copy() {
    if (!mine) { setNote(t.need); return; }
    try { await navigator.clipboard.writeText(line(mine)); tick('sent', lang); setNote(t.copied); } catch { setNote(line(mine)); }
  }
  async function picture() {
    const blob = await png(await drawGift(shown, fonts(), 3)), file = new File([blob], 'paid-2027-friend.png', { type: 'image/png' });
    tick('picture', lang);
    if (sheet && navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); } catch { /* the sheet was closed */ } else save(blob, file.name);
  }
  function turn(name: string) { tick(name ? 'back' : 'next', lang); setTo(name); setGot(null); history.replaceState(null, '', '/for'); scrollTo(0, 0); }
  function speak(l: Lang) {
    if (wishes.join() === t.ideas.join()) setWishes(SAY[l].ideas);
    setLang(l); setNote('');
  }

  if (!read || got) return (
    <main>
      <section className="till">
        <h1>{t.opened(got?.from ?? '')}</h1>
        <div className="slot" aria-hidden="true" />
      </section>
      <section className="paper"><div ref={slot} /></section>
      {got && (
        <section className="counter">
          <div className="take">
            <button className="share" onClick={() => turn('')}>{t.next}</button>
            <a className="store ink" href={APP('web-friend')} onClick={() => tick('store', lang)}>{t.app}</a>
            {got.from && <button onClick={() => turn(got.from)}>{t.back}</button>}
            <button onClick={picture}>{sheet ? t.share : t.save}</button>
          </div>
          <p><a href="/">{t.own}</a></p>
        </section>
      )}
    </main>
  );
  return (
    <main>
      <section className="till">
        <h1>{t.make}</h1>
        <form className="screen friend" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <div className="names">
            <label>{t.to}<input value={to} onChange={(e) => { setTo(e.target.value); setNote(''); }} maxLength={NAME} autoComplete="off" autoCapitalize="words" /></label>
            <label>{t.from}<input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={NAME} autoComplete="off" autoCapitalize="words" /></label>
          </div>
          <fieldset>
            <legend>{t.wishes}</legend>
            {Array.from({ length: MOST }, (_, i) => <input key={i} aria-label={`${t.wishes} ${i + 1}`} value={wishes[i] ?? ''} onChange={(e) => setWishes(Array.from({ length: MOST }, (_, k) => (k === i ? e.target.value : wishes[k] ?? '')))} maxLength={WISH} autoComplete="off" />)}
          </fieldset>
          <button>{sheet ? t.send : t.whatsapp}</button>
          <p className="note" role="status">{note}</p>
        </form>
        <div className="slot" aria-hidden="true" />
      </section>
      <section className="paper"><div ref={slot} /></section>
      <section className="counter">
        <div className="take">
          <button onClick={copy}>{t.copy}</button>
          <button onClick={picture}>{sheet ? t.share : t.save}</button>
        </div>
        <p>{t.privacy}</p>
        <p><select aria-label="Language" value={lang} onChange={(e) => speak(e.target.value as Lang)}>{Object.entries(LANGS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></p>
      </section>
    </main>
  );
}
