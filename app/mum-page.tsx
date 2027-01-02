import type { Metadata } from 'next';
import { HOME, RTL, type HomeLang } from '@/lib/home';
import { MUM, mumPage, mumPages } from '@/lib/mum';
import { Counted } from './count';
import Mum from './mum';
import { APP } from './out';

// The page around a mother's receipt: one address for each language, all of them static.
export function mumMeta(lang: HomeLang): Metadata {
  const { head: title, about: description } = MUM[lang], images = [{ url: `/mom/${lang}.jpg`, width: 1200, height: 630 }];
  return { title, description, alternates: { canonical: mumPage(lang), languages: { ...mumPages, 'x-default': mumPage('en') } }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images } };
}
const called = (l: string) => new Intl.DisplayNames([l], { type: 'language' }).of(l) ?? l;

export default function MumPage({ lang }: { lang: HomeLang }) {
  const t = MUM[lang];
  return (
    <main lang={lang} dir={RTL(lang) ? 'rtl' : undefined}>
      <Mum lang={lang} />
      <section className="pack">
        <h2>{t.turn}</h2>
        <p>{t.then}</p>
        <Counted event="mum-app" lang={lang} className="store" href={APP(`mom-${lang}`)}>{HOME[lang].get}</Counted>
        <p><a href={lang === 'en' ? '/' : `/${lang}`}>paid2027.com</a></p>
      </section>
      <footer>
        <p>{t.about}</p>
        <p className="langs">{Object.entries(mumPages).map(([l, path]) => <a key={l} href={path} hrefLang={l} lang={l}>{called(l)}</a>)}</p>
        <p>Commercium Limited · <a href="/terms">Terms and privacy</a></p>
      </footer>
    </main>
  );
}
