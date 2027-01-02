import type { NextConfig } from 'next';
import { KIT, kitPage, type KitLang } from './lib/kit.ts';

const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
// /kit is short enough to print on a picture. It opens the kit in the first language that the browser asks for.
const kit = (Object.keys(KIT) as KitLang[]).filter((l) => l !== 'en').map((l) => ({ source: '/kit', has: [{ type: 'header' as const, key: 'accept-language', value: `${l}([-,;].*)?` }], destination: kitPage(l), permanent: false }));
export default { poweredByHeader: false, redirects: async () => [...kit, { source: '/kit', destination: kitPage('en'), permanent: false }, { source: `/:lang(${Object.keys(KIT).join('|')})/kit`, destination: '/:lang/vision-board-2027', permanent: false }, { source: '/get', destination: 'https://apps.apple.com/app/apple-store/id6853074941?pt=128734729&ct=qr&mt=8', permanent: false }], headers: async () => [
  { source: '/:path*', headers },
  { source: '/kit', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] }, // the answer depends on the language, so nobody may keep it
  // The pages a crowd opens are the same for everyone, so the network in front of the site may keep them and answer by itself.
  ...['/', '/:lang([a-z]{2,3})', '/for/:lang*', '/open/:lang*', '/terms', '/app', '/preview/:file', '/opengraph-image.png', '/vision-board-2027', '/:lang([a-z]{2,3})/vision-board-2027', '/vision-board-wallpaper-2027', '/:lang([a-z]{2,3})/vision-board-wallpaper-2027', '/kit/:file'].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: 'public, max-age=300, s-maxage=86400, stale-while-revalidate=86400' }] })),
] } satisfies NextConfig;
