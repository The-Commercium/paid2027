'use client';
// "If your mom gave you a receipt": it prints at once, every line can be changed, and the picture goes to her.
import { useEffect, useRef, useState } from 'react';
import { HOME, type HomeLang } from '@/lib/home';
import { HEAD, LINE, LINES, MUM, TIMES } from '@/lib/mum';
import { came, tick } from './count';
import { bar, keep } from './out';
import { drawMum, png, type Fonts } from './receipt';

const fonts = (): Fonts => { const s = getComputedStyle(document.documentElement); return { mono: s.getPropertyValue('--mono'), stamp: s.getPropertyValue('--stamp') }; };
const file = (b: Blob) => new File([b], 'paid-2027-mom.png', { type: 'image/png' });

export default function Mum({ lang }: { lang: HomeLang }) {
  const t = MUM[lang], h = HOME[lang];
  const [title, setTitle] = useState(t.title), [thanks, setThanks] = useState(t.thanks);
  const [lines, setLines] = useState(t.lines), [often, setOften] = useState(TIMES);
  const [sheet, setSheet] = useState(false), [fed, setFed] = useState(0);
  const slot = useRef<HTMLDivElement>(null), told = useRef(false);
  const paper = JSON.stringify({ lang, title: title.trim() || t.title, lines: lines.map((l) => l.trim()), often, thanks: thanks.trim() });

  useEffect(() => {
    tick('mum', lang); came(lang); bar(lang);
    try { setSheet(Boolean(navigator.canShare?.({ files: [file(new Blob(['']))] }))); } catch { /* no share sheet here */ }
  }, [lang]);
  useEffect(() => {
    let live = true;
    drawMum(JSON.parse(paper), fonts(), Math.min(3, Math.ceil(devicePixelRatio || 1) + 1)).then((c) => {
      if (!live || !slot.current) return;
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', [title, ...lines].join('. '));
      slot.current.replaceChildren(c);
    });
    return () => { live = false; };
  }, [paper]); // eslint-disable-line react-hooks/exhaustive-deps
  const own = () => { if (!told.current) { told.current = true; tick('mum-own', lang); } };
  const at = <T,>(list: T[], i: number, v: T) => Array.from({ length: LINES }, (_, k) => (k === i ? v : list[k]!));

  async function send() {
    const c = await drawMum(JSON.parse(paper), fonts(), 3);
    tick('mum-sent', lang);
    if (sheet) try { await navigator.share({ files: [file(await png(c))] }); } catch { /* the sheet was closed */ } else keep(c, 'paid-2027-mom.png', lang);
  }
  async function save() { tick('mum-kept', lang); keep(await drawMum(JSON.parse(paper), fonts(), 3), 'paid-2027-mom.png', lang); }
  function again() { setFed(fed + 1); document.querySelector('.till')?.scrollIntoView({ behavior: 'smooth' }); }

  return <>
    <section className="till">
      <h1>{t.h1}</h1>
      <p className="lead">{t.lead}</p>
      <button className="share" onClick={send}>{sheet ? h.share : h.save}</button>
      <div className="slot" aria-hidden="true" />
    </section>
    <section className="paper mum"><div ref={slot} key={fed} className="feed" /></section>
    <section className="counter">
      <div className="take">
        <button className="share" onClick={send}>{sheet ? h.share : h.save}</button>
        {sheet && <button onClick={save}>{h.save}</button>}
      </div>
      <form className="screen friend own" onInput={own} onSubmit={(e) => { e.preventDefault(); again(); }}>
        <fieldset>
          <legend>{t.edit}</legend>
          <input aria-label={t.title} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={HEAD} autoComplete="off" />
          {Array.from({ length: LINES }, (_, i) => (
            <span key={i}>
              <input aria-label={`${t.edit} ${i + 1}`} value={lines[i] ?? ''} onChange={(e) => setLines(at(lines, i, e.target.value))} maxLength={LINE} autoComplete="off" />
              <input aria-label={`x ${i + 1}`} value={often[i] || '∞'} inputMode="numeric" onFocus={(e) => e.target.select()} onChange={(e) => setOften(at(often, i, Number(e.target.value.replace(/\D/g, '').slice(0, 6))))} autoComplete="off" />
            </span>
          ))}
          <input aria-label={t.thanks} value={thanks} onChange={(e) => setThanks(e.target.value)} maxLength={LINE} autoComplete="off" />
        </fieldset>
        <button>{h.print}</button>
      </form>
    </section>
  </>;
}
