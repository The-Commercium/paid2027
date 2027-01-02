import type { Metadata } from 'next';
import { isKit, KIT } from '@/lib/kit';
import Kit, { kitMeta } from '../../kit';

type Way = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(KIT).filter((l) => l !== 'en').map((lang) => ({ lang }));
export async function generateMetadata({ params }: Way): Promise<Metadata> { const { lang } = await params; return kitMeta(isKit(lang) ? lang : 'en'); }
export default async function Page({ params }: Way) { const { lang } = await params; return <Kit lang={isKit(lang) ? lang : 'en'} />; }
