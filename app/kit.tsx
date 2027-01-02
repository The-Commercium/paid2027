import type { Metadata } from 'next';
import { RTL } from '@/lib/home';
import { KIT, kitFile, kitPage, kitPages, lockFile, LOCKS, prints, type KitLang } from '@/lib/kit';
import { Counted, Seen } from './count';

// The page that gives the printable kit away. One address for each language, all of them static.
export function kitMeta(lang: KitLang): Metadata {
  const { title, about: description } = KIT[lang], images = [{ url: `/kit/${lang}-wide.jpg`, width: 1200, height: 630 }, { url: `/kit/${lang}.jpg`, width: 1000, height: 1500 }];
  return { title, description, alternates: { canonical: kitPage(lang), languages: { ...kitPages, 'x-default': kitPage('en') } }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images: images[0] } };
}
const called = (l: string) => new Intl.DisplayNames([l], { type: 'language' }).of(l) ?? l;

export default function Kit({ lang }: { lang: KitLang }) {
  const t = KIT[lang], all = prints(lang), file = kitFile(lang), till = `${lang === 'en' ? '/' : `/${lang}`}?kit`;
  return (
    <main className="kit" lang={lang} dir={RTL(lang) ? 'rtl' : undefined}>
      <Seen event="kit" lang={lang} />
      <h1>{t.h1}</h1>
      <p>{t.lead}</p>
      <Counted event="pdf" lang={lang} className="store" href={file} target="_blank">{t.get}</Counted>
      <p className="small">{t.note}</p>
      <a href={file} target="_blank" className="look"><img src={`/kit/${lang}-page.jpg`} width={900} height={1273} alt={t.title} /></a>
      <section>
        <h2>{t.own}</h2>
        <p>{t.photo}</p>
        <a className="store" href={till}>{t.mine}</a>
      </section>
      <ol><li>{t.print}</li><li>{t.cut}</li><li>{t.stick}</li></ol>
      <p>{t.use}</p>
      <h2>{t.locks}</h2>
      <p className="small">{t.save}</p>
      <div className="locks">{Object.keys(LOCKS).map((id) => <Counted key={id} event="wall" lang={lang} href={lockFile(lang, id)} target="_blank"><img src={lockFile(lang, id, true)} width={360} height={780} loading="lazy" alt={`${all.find((p) => p.id === id)?.name}, 2027`} /></Counted>)}</div>
      <h2>{t.list}</h2>
      <ul>{all.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      <nav>{Object.entries(kitPages).map(([l, path]) => <a key={l} href={path} hrefLang={l} lang={l}>{called(l)}</a>)}</nav>
      <p className="small"><a href={till}>paid2027.com</a> · Commercium Limited · <a href="/terms">Terms and privacy</a></p>
    </main>
  );
}
