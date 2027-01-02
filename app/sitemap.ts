import type { MetadataRoute } from 'next';
import { LANGS } from '@/lib/gift';
import { homePages } from '@/lib/home';
import { kitPages, lockFile, LOCKS, type KitLang } from '@/lib/kit';
import { wallPages } from '@/lib/more';
import { mumPages } from '@/lib/mum';

const at = (path: string) => `https://paid2027.com${path}`;
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.keys(LANGS).map((l) => [l, at(`/for/${l}`)]));
  const home = Object.fromEntries(Object.entries(homePages).map(([l, path]) => [l, at(path)]));
  const kit = Object.fromEntries(Object.entries(kitPages).map(([l, path]) => [l, at(path)])), walls = Object.fromEntries(Object.entries(wallPages).map(([l, path]) => [l, at(path)]));
  const mum = Object.fromEntries(Object.entries(mumPages).map(([l, path]) => [l, at(path)]));
  return [...Object.values(home).map((url) => ({ url, alternates: { languages: home } })), { url: at('/for'), alternates: { languages } }, ...Object.values(languages).map((url) => ({ url, alternates: { languages } })), ...Object.entries(kit).map(([l, url]) => ({ url, alternates: { languages: kit }, images: [at(`/kit/${l.slice(0, 2)}.jpg`), at(`/kit/${l.slice(0, 2)}-page.jpg`)] })), ...Object.entries(walls).map(([l, url]) => ({ url, alternates: { languages: walls }, images: Object.keys(LOCKS).map((id) => at(lockFile(l.slice(0, 2) as KitLang, id))) })), ...Object.entries(mum).map(([l, url]) => ({ url, alternates: { languages: mum }, images: [at(`/mom/${l.split('-')[0]}.jpg`)] })), { url: at('/terms') }];
}
