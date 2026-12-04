import type { NextConfig } from 'next';
import redirects from './src/data/redirects.json';
const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingExcludes: {
    '*': [
      './.local/**',
      './.env*',
      './tests/**',
      './scripts/**',
      './playwright-report/**',
      './test-results/**',
    ],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85, 90],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    return redirects.map((rule) => ({
      ...rule,
      has: rule.has?.map((condition) => ({ ...condition, type: 'query' as const })),
    }));
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'" +
              (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '') +
              "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src 'self' https://www.google.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
          },
        ],
      },
    ];
  },
};
export default nextConfig;
