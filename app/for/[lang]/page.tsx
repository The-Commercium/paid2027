import type { Metadata } from 'next';
import { isLang, LANGS } from '@/lib/gift';
import { SAY } from '@/lib/words';
import Friend from '../../friend';

type Way = { params: Promise<{ lang: string }> };
const pages = Object.fromEntries(Object.keys(LANGS).map((l) => [l, `/for/${l}`]));
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LANGS).map((lang) => ({ lang }));
export async function generateMetadata({ params }: Way): Promise<Metadata> {
  const { lang } = await params, l = isLang(lang) ? lang : 'en', say = SAY[l];
  const title = say.make.replace(/\.$/, ''), description = say.about, images = [`/preview/${l}.jpg`];
  return { title, description, alternates: { canonical: `/for/${l}`, languages: { ...pages, 'x-default': '/for' } }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images } };
}
export default async function Page({ params }: Way) { const { lang } = await params; return <Friend first={isLang(lang) ? lang : 'en'} />; }
