import type { Metadata } from 'next';
import { isHome, type HomeLang } from '@/lib/home';
import { MUM } from '@/lib/mum';
import Mum, { mumMeta } from '../../mum-page';

type Way = { params: Promise<{ lang: string }> };
const known = (l: string): HomeLang => (isHome(l) ? l : 'en');
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(MUM).filter((l) => l !== 'en').map((lang) => ({ lang }));
export async function generateMetadata({ params }: Way): Promise<Metadata> { return mumMeta(known((await params).lang)); }
export default async function Page({ params }: Way) { return <Mum lang={known((await params).lang)} />; }
