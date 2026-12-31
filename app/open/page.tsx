import type { Metadata } from 'next';
import Friend from '../friend';

const title = 'Someone printed your 2027', description = 'Open it to see what is already paid.', images = ['/opengraph-image.png'];
export const metadata: Metadata = { title, description, robots: { index: false }, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images } };
export default function Page() { return <Friend opened />; }
