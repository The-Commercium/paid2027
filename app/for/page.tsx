import type { Metadata } from 'next';
import Friend from '../friend';

const title = 'Print a friend’s 2027', description = 'Write what they get next year and send the link. They open it and the receipt prints, already paid.', images = ['/opengraph-image.png'];
export const metadata: Metadata = { title, description, openGraph: { title, description, images, type: 'website' }, twitter: { card: 'summary_large_image', title, description, images } };
export default function Page() { return <Friend />; }
