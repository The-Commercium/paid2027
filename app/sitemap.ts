import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/gift';

const at = (path: string) => `https://paid2027.com${path}`;
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.keys(LANGS).map((l) => [l, at(`/for/${l}`)]));
  return [{ url: at('/') }, { url: at('/for'), alternates: { languages } }, ...Object.values(languages).map((url) => ({ url, alternates: { languages } })), { url: at('/terms') }];
}
