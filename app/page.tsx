import type { Metadata } from 'next';
import { homePages } from '@/lib/home';
import Till from './till';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { alternates: { canonical: '/', languages: { ...homePages, 'x-default': '/' } } };
export default function Page() {
  return <Till />;
}
