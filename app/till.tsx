'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CARD, cardLink, cardPrice, isApple, PACK, ticket } from '@/lib/card';
import { HOME, homeLang, RTL, type HomeLang } from '@/lib/home';
import { KIT_NAME } from '@/lib/kitname';
import { PAPER } from '@/lib/paper';
import { digits, money, plan, readAmount, toMinor, totals, weeksUntil, type Wish } from '@/lib/plan';
import { dither } from '@/lib/print';
import { social } from '@/lib/social';
import { GET } from '@/lib/qr';
import { TAP, tapPrice, TAPS, type Tap } from '@/lib/tap';
import { came, tick } from './count';
import { APP, bar, keep, save } from './out';
import { draw, load, png, wallpaper, type Fonts } from './receipt';

const KEEP = 'paid2027';
const MAX = 12;
const CURRENCIES = ['USD', 'EUR', 'GBP', 'TRY', 'CAD', 'AUD', 'JPY', 'INR', 'BRL', 'CHF', 'SEK', 'PLN', 'KRW', 'TWD', 'PHP', 'IDR', 'THB', 'VND', 'BDT', 'PKR', 'AED', 'SAR', 'UAH', 'RON', 'MXN'];
const MONEY: Record<string, string> = { GB: 'GBP', TR: 'TRY', CA: 'CAD', AU: 'AUD', JP: 'JPY', IN: 'INR', BR: 'BRL', CH: 'CHF', SE: 'SEK', PL: 'PLN', KR: 'KRW', TW: 'TWD', PH: 'PHP', ID: 'IDR', TH: 'THB', VN: 'VND', BD: 'BDT', PK: 'PKR', AE: 'AED', SA: 'SAR', UA: 'UAH', RO: 'RON', MX: 'MXN' };
// On a computer the way to the iPhone app is its camera: paid2027.com/get.
const CODE = GET.map((row, y) => [...row].map((on, x) => (on === '1' ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('');

// A count without names: see app/api/tick.
const SAMPLE: Wish = { id: 'sample', name: '', store: '', minor: 380_000, currency: 'USD', due: '2027-10-04', picture: '/wish/japan.png' };

// What the phone app does for itself: the App Store, Photos, the share sheet, reminders, and opening the shop's page.
export type Read = { name?: string | null; price?: number | null; currency?: string | null; store?: string; image?: string | null; error?: string };
export type Shell = {
  owned: boolean; price: string | null; legal: string;
  buy(): Promise<string>; restore(): Promise<string>;
  read(link: string): Promise<Read>;
  save(blob: Blob, name: string): Promise<string>;
  remind(on: boolean): Promise<boolean>; tick(): void;
};

type Draft = { name: string; price: string; currency: string; due: string; store: string; picture?: string; own?: boolean };
const blank = (currency: string): Draft => ({ name: '', price: '', currency, due: '2027-12-31', store: '' });

const PICTURES = 'image/jpeg,image/png,image/webp,image/avif,image/gif'; // an iPhone turns its own format into JPEG for this list

// At the address of a competition entry everything is open, so that a jury can use all of it: NEXT_PUBLIC_OPEN=1.
const OPEN = process.env.NEXT_PUBLIC_OPEN === '1';
// Pictures become 1-bit prints at the width of a real print head.
async function toPrint(src: string, tallest = 300): Promise<string> {
  const i = await load(src);
  const w = 328, h = Math.max(60, Math.min(tallest, Math.round((w * i.naturalHeight) / i.naturalWidth)));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  const k = Math.min(w / i.naturalWidth, h / i.naturalHeight);
  x.drawImage(i, (w - i.naturalWidth * k) / 2, (h - i.naturalHeight * k) / 2, i.naturalWidth * k, i.naturalHeight * k);
  const px = x.getImageData(0, 0, w, h);
  px.data.set(dither(px.data, w, h));
  x.putImageData(px, 0, 0);
  return c.toDataURL('image/png');
}

export default function Till({ shell, first }: { shell?: Shell; first?: HomeLang }) {
  const [lang, setLang] = useState<HomeLang>(first ?? 'en');
  const t = HOME[lang], w = PACK[lang];
  const [card, setCard] = useState(false); // this visitor buys the pack here, by card
  const [price, setPrice] = useState(CARD.price);
  const [link, setLink] = useState('');
  const [draft, setDraft] = useState<Draft>(blank('USD'));
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'' | 'read' | 'pack' | 'pay'>('');
  const [note, setNote] = useState('');
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [at, setAt] = useState(0);
  const [want, setWant] = useState<Wish | null>(null); // the receipt that waits for the pack
  const [pass, setPass] = useState<string | null>(null);
  const [printing, setPrinting] = useState(0);
  const [said, setSaid] = useState('');
  const [remind, setRemind] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const slot = useRef<HTMLDivElement>(null), mouth = useRef<HTMLDivElement>(null), half = useRef<HTMLDivElement>(null);
  const once = useRef(false), [ready, setReady] = useState(false); // nothing is stored before the old state has been read

  const fonts = useCallback((): Fonts => {
    const s = getComputedStyle(document.documentElement);
    return { mono: `${s.getPropertyValue('--mono').split(',')[0]}, ui-monospace, Menlo, Consolas, monospace`, stamp: s.getPropertyValue('--stamp') };
  }, []);
  const sample = useMemo(() => ({ ...SAMPLE, name: PAPER[lang].trip }), [lang]);
  const shown = wishes[at] ?? sample;
  const paid = shell ? shell.owned : OPEN || Boolean(pass);
  const locked = !paid && wishes.some((one) => !one.tap); // a receipt from a key gives way to the first one of your own
  const full = wishes.length >= MAX, real = wishes.length > 0;

  useEffect(() => {
    if (once.current) return;
    once.current = true;
    let before: string[] = []; try { before = [sessionStorage.lang ?? '']; } catch { /* private window */ } // the language in which the pack was bought
    const l = first ?? (shell ? 'en' : homeLang([...before, ...navigator.languages]));
    setLang(l);
    if (!shell) { document.documentElement.lang = l === 'zh' ? 'zh-Hant' : l; tick('see', l); came(l); bar(l); }
    const region = new Intl.Locale(navigator.language).maximize().region ?? '';
    const guess = MONEY[region] ?? (/^(DE|FR|IT|ES|NL|IE|AT|BE|PT|FI|GR)$/.test(region) ? 'EUR' : 'USD');
    setPrice(cardPrice(guess));
    setDraft(blank(guess));
    let waited: Wish | null = null;
    try {
      const k = JSON.parse(localStorage.getItem(KEEP) ?? '{}'); waited = k.want ?? null;
      if (Array.isArray(k.wishes)) { setWishes(k.wishes); setAt(Math.max(0, k.wishes.length - 1)); }
      if (k.remind) setRemind(true);
      if (k.pass && !shell) setPass(k.pass);
    } catch { /* a broken store starts empty */ }
    const bought = shell ? null : ticket(location.search);
    if (bought) { history.replaceState(null, '', location.pathname); setPass(bought); setNote(PACK[l].paid); tick('ticket', l); if (waited) { setWishes((all) => { setAt(all.length); return [...all, waited!]; }); setPrinting(1); } } else if (waited) setWant(waited);
    setCard(!shell && Boolean(CARD.link) && !isApple(navigator.userAgent, navigator.maxTouchPoints));
    try { setCanShare(Boolean(navigator.canShare?.({ files: [new File([''], 'r.png', { type: 'image/png' })] }))); } catch { /* no share sheet here */ }
    setReady(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) try { localStorage.setItem(KEEP, JSON.stringify({ wishes, pass, remind, want: pass ? null : want })); } catch { /* private window */ } }, [wishes, pass, remind, want, ready]);

  const paint = useCallback((box: React.RefObject<HTMLDivElement | null>, wish: Wish) => {
    let live = true;
    document.fonts.ready.then(async () => {
      const f = fonts();
      await Promise.all([document.fonts.load(`700 20px ${f.mono}`), document.fonts.load(`400 20px ${f.mono}`), document.fonts.load(`400 40px ${f.stamp}`)]);
      const c = await draw(wish, f, Math.min(3, Math.ceil(devicePixelRatio || 1) + 1), new Date(), lang);
      if (!live || !box.current) return;
      c.setAttribute('role', 'img');
      const p = plan(wish.minor, weeksUntil(wish.due, new Date()));
      c.setAttribute('aria-label', `Receipt dated ${wish.due}. ${wish.name}. Total ${money(wish.minor, wish.currency)}, paid. ${money(p.weekly, wish.currency)} a week.`);
      box.current.replaceChildren(c);
    });
    return () => { live = false; };
  }, [fonts, lang]);
  useEffect(() => paint(slot, shown), [shown, paint, printing]);
  // To the slot, once the typed form above it has closed: before that the slot stands lower, and the page would stop past the head of the receipt.
  useEffect(() => { if (printing) mouth.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [printing]);
  // Without the pack the next receipt stands half out of its slot: the one just asked for, or else the next key.
  useEffect(() => {
    if (shell || paid || !ready) return;
    const next = want ?? check(key(TAPS.find((k) => !wishes.some((one) => one.picture === `/wish/${k.id}.png`)) ?? TAPS[0]), true);
    if (next) return paint(half, next);
  }, [want, wishes, paid, ready, paint, draft.currency]); // eslint-disable-line react-hooks/exhaustive-deps

  // Your own photo never leaves the browser. It may be a portrait.
  async function own(input: HTMLInputElement, use: (picture: string) => void) {
    const file = input.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    try { use(await toPrint(url, 437)); setNote(''); } catch { setNote('This browser cannot read that picture. Try a JPEG or a PNG.'); } finally { URL.revokeObjectURL(url); input.value = ''; }
  }
  function more(w: Wish) { setWant(w); setNote(''); (half.current ?? document.getElementById('pack'))?.scrollIntoView({ behavior: 'smooth' }); if (!shell) tick('lock', lang); }
  async function read() {
    if (busy) return;
    if (!link.trim()) { setOpen(true); setNote(t.needBoth); return; }
    setBusy('read'); setNote('');
    try {
      const f: Read = shell ? await shell.read(link) : await (await fetch('/api/price', { method: 'POST', body: JSON.stringify({ url: link }) })).json();
      const currency = f.currency ?? draft.currency;
      const picture = draft.own ? draft.picture : f.image ? await toPrint(f.image).catch(() => undefined) : undefined;
      const next: Draft = { ...draft, name: f.name ?? '', price: f.price ? String(f.price) : '', currency, store: f.store ?? '', picture };
      setDraft(next);
      if (f.name && f.price) { ring(check(next)); return; }
      setOpen(true);
      setNote((lang === 'en' && f.error) || (f.name ? t.noPrice : t.noShop));
    } catch { setOpen(true); setNote(t.offline); } finally { setBusy(''); }
  }

  function key(k: Tap): Draft {
    const names = TAP[lang], soon = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    return { ...blank(draft.currency), name: k.id === 'japan' ? PAPER[lang].trip : names[`${k.id}Name`], price: String(tapPrice(k.usd, draft.currency)), due: k.due > soon ? k.due : '2027-12-31', picture: `/wish/${k.id}.png` };
  }
  function check(d: Draft, tap = false): Wish | null {
    const amount = readAmount(d.price);
    if (!d.name.trim() || !amount) { setNote(t.short); return null; }
    if (d.due <= new Date().toISOString().slice(0, 10)) { setNote(t.past); return null; }
    return { id: crypto.randomUUID(), name: d.name.trim().slice(0, 140), store: d.store, minor: toMinor(amount, d.currency), currency: d.currency, due: d.due, picture: d.picture, ...(tap && { tap }) };
  }

  function ring(w: Wish | null) {
    if (!w) return;
    if (w.tap ? !paid && real : locked) { more(w); return; }
    setWishes((all) => { const kept = paid ? all : []; setAt(kept.length); return [...kept, w]; });
    setPrinting((n) => n + 1); if (shell) shell.tick(); else tick(w.tap ? 'tap' : 'print', lang);
    setSaid(''); setOpen(false); setLink(''); setNote(''); setDraft(blank(w.currency));
  }

  function change(patch: Partial<Wish>) { setWishes((all) => all.map((w, i) => (i === at ? { ...w, ...patch } : w))); }
  async function download(kind: 'receipt' | 'wallpaper') {
    const c = await draw(shown, fonts(), 3, new Date(), lang);
    const picture = kind === 'receipt' ? c : wallpaper(c), name = `paid-2027-${kind}.png`;
    if (shell) setSaid(await shell.save(await png(picture), name)); else { tick('keep', lang); keep(picture, name, lang); }
  }
  async function share() {
    const blob = await png(await draw(shown, fonts(), 3, new Date(), lang));
    try { await navigator.share({ files: [new File([blob], 'paid-2027-receipt.png', { type: 'image/png' })] }); } catch { /* the sheet was closed */ }
  }
  async function downloadPack() {
    setBusy('pack');
    try { const { pack } = await import('./pack'); const zip = await pack(wishes, fonts(), new Date(), lang); if (shell) await shell.save(zip, 'paid-2027.zip'); else save(zip, 'paid-2027.zip'); } catch { setNote(w.fail); } finally { setBusy(''); }
  }
  async function store(what: 'buy' | 'restore') {
    setBusy('pay'); setNote('');
    try { setNote(await shell![what]()); } catch { setNote('The App Store did not answer. Nothing was charged.'); } finally { setBusy(''); }
  }
  const aside = Math.min(shown.saved ?? 0, shown.minor);
  const step = Math.min(plan(shown.minor, weeksUntil(shown.due, new Date())).weekly, shown.minor - aside);
  return (
    <main lang={lang === 'zh' ? 'zh-Hant' : lang} dir={RTL(lang) ? 'rtl' : 'ltr'}>
      <section className="till">
        <h1>{t.head}</h1>
        <form className="screen" onSubmit={(e) => { e.preventDefault(); read(); }}>
          {!shell && <fieldset className="six">
            <legend>{TAP[lang].ask}</legend>
            {TAPS.map((k) => <button type="button" key={k.id} disabled={full} onClick={() => ring(check(key(k), true))}><img src={`/wish/${k.id}.png`} alt="" width="328" height="172" />{TAP[lang][k.id]}</button>)}
          </fieldset>}
          <label htmlFor="link">{t.ask}</label>
          <div className="keys">
            <input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="shop.com/that-thing" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={full} />
            <button disabled={busy === 'read' || full}>{busy === 'read' ? t.reading : t.print}</button>
          </div>
          <p className="note" role="status">{busy === 'read' ? t.opening : full ? w.roll : note ? `${note} ` : `${t.none} `}{(!note || note === w.paid) && !busy && !full && <button type="button" className="text" onClick={() => setOpen(true)}>{t.type}</button>}</p>
        </form>
        {open && (
          <form className="by-hand" onSubmit={(e) => { e.preventDefault(); ring(check(draft)); }}>
            <label>{t.what}<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={140} autoFocus /></label>
            <label>{t.price}<input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} inputMode="decimal" /></label>
            <label>{t.currency}<select value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value })}>{[...new Set([draft.currency, ...CURRENCIES])].map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>{t.due}<input type="date" value={draft.due} min="2027-01-01" max="2027-12-31" onChange={(e) => setDraft({ ...draft, due: e.target.value })} /></label>
            <label className="photo">{draft.picture && <img src={draft.picture} alt="" />}{t.photo}<input type="file" accept={PICTURES} onChange={(e) => own(e.target, (picture) => setDraft((d) => ({ ...d, picture, own: true })))} /></label>
            <button>{t.print}</button>
          </form>
        )}
        {!shell && <a href="/for">{t.friend}</a>}
        <div className="slot" aria-hidden="true" ref={mouth} />
      </section>

      <section className="paper" key={`${shown.id}-${printing}`}>
        <div className={printing ? 'feed' : ''} ref={slot} />
      </section>

      <section className="counter">
        {real ? (
          <>
            {wishes.length > 1 && <nav aria-label="Your receipts">{wishes.map((w, i) => <button key={w.id} aria-current={i === at} onClick={() => setAt(i)}>{i + 1}</button>)}</nav>}
            <div className="edit">
              <label>{t.due}<input type="date" value={shown.due} min="2027-01-01" max="2027-12-31" onChange={(e) => e.target.value && change({ due: e.target.value })} /></label>
              <button className="text" onClick={() => { setWishes((all) => all.filter((_, i) => i !== at)); setAt(Math.max(0, at - 1)); }}>{t.tear}</button>
            </div>
            {shell && <div className="aside">
              <p><b>{money(aside, shown.currency)}</b> of {money(shown.minor, shown.currency)} put aside</p>
              <progress value={aside} max={shown.minor} aria-label="Put aside so far" />
              {step > 0 ? <button onClick={() => { change({ saved: aside + step }); shell?.tick(); }}>I put {money(step, shown.currency)} aside</button> : <p><b>All of it. Go and buy it.</b></p>}
              {aside > 0 && <button className="text" onClick={() => change({ saved: 0 })}>Start again from zero</button>}
              {shell && <label className="remind"><input type="checkbox" checked={remind} onChange={async (e) => { const on = e.target.checked; const ok = await shell.remind(on); setRemind(on && ok); setSaid(on && !ok ? 'Notifications are off for this app. Turn them on in Settings.' : ''); }} />Remind me every Monday</label>}
            </div>}
            <label className="photo">{t.photo}<input type="file" accept={PICTURES} onChange={(e) => own(e.target, (picture) => { change({ picture }); setPrinting((n) => n + 1); })} /></label>
            <div className="take">
              {canShare && !shell && <button className="share" onClick={share}>{t.share}</button>}
              <button onClick={() => download('receipt')}>{t.save}</button>
              <button onClick={() => download('wallpaper')}>{t.paper}</button>
            </div>
            <p className="said" role="status">{said}</p>
          </>
        ) : <p>{t.sample}</p>}
      </section>

      {!paid && !shell && <div className="half" key={want?.id ?? 'next'} ref={half} />}
      <section className="pack" id="pack">
        {paid ? (
          <>
            <h2>{w.count.replace('{n}', String(wishes.length))}</h2>
            {totals(wishes, new Date()).map((sum) => <p className="sum" key={sum.currency}><span>{w.all}</span><b>{money(sum.minor, sum.currency, lang)}</b><span>{w.week}</span><b>{money(sum.weekly, sum.currency, lang)}</b></p>)}
            <button onClick={downloadPack} disabled={!real || busy === 'pack'}>{busy === 'pack' ? w.busy : w.zip}</button>
            {OPEN && !shell && <p lang="en">Everything is open at this address, for the jury of the AWS Amplify Your Ideas competition.</p>}
            {pass && <p>{w.keep} <a href={`/?paid=${pass}`} dir="ltr">paid2027.com/?paid=…{pass.slice(-6)}</a></p>}
          </>
        ) : !shell ? (
          <>
            <h2>{card ? w.open : t.free}</h2>
            {card ? <a className="store" href={cardLink(lang)} onClick={() => { tick('card', lang); try { sessionStorage.lang = lang; } catch { /* private window */ } }}><span>{w.pay} · <bdi>{price}</bdi></span></a>
              : <a className="store" href={APP(lang === 'en' ? 'web-pack' : `web-${lang}`)} onClick={() => tick('app', lang)}>{t.get}</a>}
            <p>{card ? w.once : t.once}</p>
            <ul>
              <li>{t.every}</li>
              <li>{t.each}</li>
              <li>{t.sheets}</li>
            </ul>
            <figure className="scan"><svg viewBox="-2 -2 29 29" aria-hidden="true"><path d={CODE} /></svg><figcaption>{t.scan}</figcaption></figure>
          </>
        ) : (
          <>
            <h2>The first receipt is free. The whole year is {shell.price}.</h2>
            <ul>
              <li>Twelve receipts, one for each thing you want</li>
              <li>Print sheets at real receipt size, for A4 and US Letter</li>
              <li>A phone wallpaper of every receipt</li>
              <li>Everything in one file you can send or print</li>
              <li>One total: what the year costs, and what to put aside each week</li>
            </ul>
            <button onClick={() => store('buy')} disabled={!shell.price || busy === 'pay'}>{shell.price ? `Get the pack, ${shell.price}` : 'On sale soon'}</button>
            {note && <p role="status">{note}</p>}
            <p>One payment. No account, no subscription.</p>
            <button className="text" onClick={() => store('restore')} disabled={busy === 'pay'}>Restore purchase</button>
          </>
        )}
      </section>
      <footer><p>{shell ? 'Your receipts stay on this phone.' : t.stay} {w.prices}</p><a href={shell?.legal ?? '/terms'} target={shell && '_blank'}>{w.terms}</a>{!shell && KIT_NAME[lang] && <a href={`${lang === 'en' ? '' : `/${lang}`}/vision-board-2027`}>{KIT_NAME[lang]}</a>}{!shell && <p>{social.map(([name, url], i) => <span key={name}>{i > 0 && ' · '}<a href={url}>{name}</a></span>)}</p>}</footer>
    </main>
  );
}
