import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/gift';
import { homePages } from '@/lib/home';

const at = (path: string) => `https://paid2027.com${path}`;
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.keys(LANGS).map((l) => [l, at(`/for/${l}`)]));
  const home = Object.fromEntries(Object.entries(homePages).map(([l, path]) => [l, at(path)]));
  return [...Object.values(home).map((url) => ({ url, alternates: { languages: home } })), { url: at('/for'), alternates: { languages } }, ...Object.values(languages).map((url) => ({ url, alternates: { languages } })), { url: at('/terms') }];
}
