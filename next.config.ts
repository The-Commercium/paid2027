import type { NextConfig } from 'next';

const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
export default { poweredByHeader: false, redirects: async () => [{ source: '/get', destination: 'https://apps.apple.com/app/apple-store/id6853074941?pt=128734729&ct=qr&mt=8', permanent: false }], headers: async () => [
  { source: '/:path*', headers },
  // The pages a crowd opens are the same for everyone, so the network in front of the site may keep them and answer by itself.
  ...['/', '/:lang([a-z]{2,3})', '/for/:lang*', '/open/:lang*', '/terms', '/app', '/preview/:file', '/opengraph-image.png'].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: 'public, max-age=300, s-maxage=86400, stale-while-revalidate=86400' }] })),
] } satisfies NextConfig;
