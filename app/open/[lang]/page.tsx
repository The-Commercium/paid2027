import type { Metadata } from 'next';
import { isLang, LANGS } from '@/lib/gift';
import { SAY } from '@/lib/words';
import Friend from '../../friend';

// The title above the link in a message speaks the language of the person who sent it.
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LANGS).map((lang) => ({ lang }));
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params, say = SAY[isLang(lang) ? lang : 'en'];
  const title = say.opened('').replace(/\.$/, ''), description = say.peek, images = [`/preview/${isLang(lang) ? lang : 'en'}.jpg`];
  return { title, description, robots: { index: false }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images } };
}
export default function Page() { return <Friend opened />; }
