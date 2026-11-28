import type { NextConfig } from 'next';

const PRIVATE_PATHS = [
  '/account/:path*',
  '/home',
  '/cart',
  '/checkout',
  '/custom-orders/:path*',
  '/bulk-orders/:path*',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
];

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  // 65 is for the large hero artwork; 75 is the default everywhere else.
  images: { qualities: [65, 75] },
  async headers() {
    return PRIVATE_PATHS.map((source) => ({
      source,
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }));
  },
  async rewrites() {
    const api = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';
    return [{ source: '/api/v1/:path*', destination: `${api}/api/v1/:path*` }];
  },
};

export default nextConfig;
