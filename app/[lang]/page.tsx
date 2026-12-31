import type { Metadata } from 'next';
import { HOME, homePages, isHome } from '@/lib/home';
import { onSale } from '@/lib/pay';
import Till from '../till';

type Way = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(HOME).filter((l) => l !== 'en').map((lang) => ({ lang }));
export async function generateMetadata({ params }: Way): Promise<Metadata> {
  const { lang } = await params, { title, about: description } = HOME[isHome(lang) ? lang : 'en'];
  return { title, description, alternates: { canonical: `/${lang}`, languages: { ...homePages, 'x-default': '/' } }, openGraph: { title, description, type: 'website' }, twitter: { card: 'summary_large_image', title, description } };
}
export default async function Page({ params }: Way) { const { lang } = await params; return <Till first={isHome(lang) ? lang : 'en'} onSale={onSale} price={process.env.PACK_PRICE ?? '$7'} />; }
