import type { Metadata, Viewport } from 'next';
import { Allerta_Stencil, Share_Tech_Mono, Space_Mono } from 'next/font/google';
import { social } from '@/lib/social';
import './globals.css';

const mono = Space_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '700'], variable: '--font-mono', display: 'block' });
const screen = Share_Tech_Mono({ subsets: ['latin'], weight: '400', variable: '--font-screen' });
const stamp = Allerta_Stencil({ subsets: ['latin'], weight: '400', variable: '--font-stamp', display: 'block' });

const title = 'Paid 2027: print the receipt before you can afford it';
const description = 'Paste a link to something you want. Get its receipt, dated 2027 and stamped paid, with the amount to put aside each week.';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? 'https://paid2027.com'),
  title, description, itunes: { appId: '6853074941' }, openGraph: { title, description, type: 'website' }, twitter: { card: 'summary_large_image', title, description },
};
export const viewport: Viewport = { themeColor: '#23272b' };

const product = {
  '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Paid 2027', operatingSystem: 'iOS', applicationCategory: 'LifestyleApplication',
  url: 'https://paid2027.com', downloadUrl: 'https://apps.apple.com/app/id6853074941', sameAs: social.map(([, url]) => url),
  publisher: { '@type': 'Organization', name: 'Commercium Limited', url: 'https://thecommercium.com' },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${mono.variable} ${screen.variable} ${stamp.variable}`}><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} /></body></html>;
}
