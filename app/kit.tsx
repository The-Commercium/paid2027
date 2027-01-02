import type { Metadata } from 'next';
import { HOME, RTL } from '@/lib/home';
import { KIT, kitFile, kitPage, kitPages, lockFile, LOCKS, prints, type KitLang } from '@/lib/kit';
import { MORE, wallPage, wallPages } from '@/lib/more';
import { Counted, Seen } from './count';
import { APP, barData } from './out';

// The page that gives the printable kit away. One address for each language, all of them static.
export function kitMeta(lang: KitLang): Metadata {
  const { title, about: description } = KIT[lang], images = [{ url: `/kit/${lang}-wide.jpg`, width: 1200, height: 630 }, { url: `/kit/${lang}.jpg`, width: 1000, height: 1500 }];
  return { title: MORE[lang].head, description, alternates: { canonical: kitPage(lang), languages: { ...kitPages, 'x-default': kitPage('en') } }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images: images[0] } };
}
export function wallMeta(lang: KitLang): Metadata {
  const [title, description] = MORE[lang].wall, images = [{ url: `/kit/${lang}-wall-wide.jpg`, width: 1200, height: 630 }, { url: `/kit/${lang}-wall.jpg`, width: 1000, height: 1500 }];
  return { title, description, alternates: { canonical: wallPage(lang), languages: { ...wallPages, 'x-default': wallPage('en') } }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images: images[0] } };
}
const called = (l: string) => new Intl.DisplayNames([l], { type: 'language' }).of(l) ?? l;

const till = (lang: KitLang) => `${lang === 'en' ? '/' : `/${lang}`}?kit`;
const Foot = ({ lang, pages }: { lang: KitLang; pages: Record<string, string> }) => <>
  <nav>{Object.entries(pages).map(([l, path]) => <a key={l} href={path} hrefLang={l} lang={l}>{called(l)}</a>)}</nav>
  <p className="small"><a href={till(lang)}>paid2027.com</a> · Commercium Limited · <a href="/terms">Terms and privacy</a></p>
</>;
const Own = ({ lang }: { lang: KitLang }) => <section><h2>{KIT[lang].own}</h2><p>{KIT[lang].photo}</p><a className="store" href={till(lang)}>{KIT[lang].mine}</a><Counted event="app" lang={lang} className="store paper" href={APP(`kit-${lang}`)}>{HOME[lang].get}</Counted></section>;
// Lock screens: one tap opens the whole picture, and the phone saves it from there.
function Locks({ lang, from, to }: { lang: KitLang; from: number; to: number }) {
  const name = Object.fromEntries(prints(lang).map((p) => [p.id, p.name])), [word] = MORE[lang].wall[0].split(/\s*[:：]\s*/);
  return <div className="locks">{Object.keys(LOCKS).slice(from, to).map((id) => <Counted key={id} event="wall" lang={lang} href={lockFile(lang, id)} target="_blank"><img src={lockFile(lang, id, true)} width={360} height={780} loading={from ? 'lazy' : undefined} alt={`${word}: ${name[id]}`} /></Counted>)}</div>;
}

export default function Kit({ lang }: { lang: KitLang }) {
  const t = KIT[lang], file = kitFile(lang);
  return (
    <main className="kit" lang={lang} dir={RTL(lang) ? 'rtl' : undefined}>
      <Seen event="kit" lang={lang} bar={barData(lang, 'kit-bar')} />
      <h1>{t.h1}</h1>
      <p>{t.lead}</p>
      <Counted event="pdf" lang={lang} className="store" href={file} target="_blank">{t.get}</Counted>
      <p className="small">{t.note}</p>
      <a href={file} target="_blank" className="look"><img src={`/kit/${lang}-page.jpg`} width={900} height={1273} alt={t.title} /></a>
      <Own lang={lang} />
      <ol><li>{t.print}</li><li>{t.cut}</li><li>{t.stick}</li></ol>
      <p>{t.use}</p>
      <h2>{t.locks}</h2>
      <p className="small">{t.save}</p>
      <Locks lang={lang} from={0} to={6} />
      <p><a href={wallPage(lang)}>{MORE[lang].wall[0]}</a></p>
      <h2>{t.list}</h2>
      <ul>{prints(lang).map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      {MORE[lang].ask.map(([q, a]) => <div className="ask" key={q}><h2>{q}</h2><p>{a}</p></div>)}
      <Foot lang={lang} pages={kitPages} />
    </main>
  );
}

// The page with the wallpapers only, for the people who look for those.
export function Walls({ lang }: { lang: KitLang }) {
  const [, , h1, lead] = MORE[lang].wall, t = KIT[lang];
  return (
    <main className="kit" lang={lang} dir={RTL(lang) ? 'rtl' : undefined}>
      <Seen event="walls" lang={lang} bar={barData(lang, 'kit-bar')} />
      <h1>{h1}</h1>
      <p>{lead}</p>
      <Locks lang={lang} from={0} to={6} />
      <Own lang={lang} />
      <Locks lang={lang} from={6} to={12} />
      <h2>{t.title}</h2>
      <a href={kitPage(lang)} className="look wide"><img src={`/kit/${lang}-wide.jpg`} width={1200} height={630} loading="lazy" alt={t.title} /></a>
      <Foot lang={lang} pages={wallPages} />
    </main>
  );
}
