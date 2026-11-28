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

// Locally the API runs on port 4000. On Vercel nothing is proxied until API_INTERNAL_URL is set.
const API_URL = process.env.API_INTERNAL_URL || (process.env.VERCEL ? null : 'http://localhost:4000');
// Search engines stay out until the business approves the launch and sets ALLOW_INDEXING=true.
const NOINDEX_PATHS = process.env.ALLOW_INDEXING === 'true' ? PRIVATE_PATHS : ['/:path*'];

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  // 65 is for the large hero artwork; 75 is the default everywhere else.
  images: { qualities: [65, 75] },
  async headers() {
    return NOINDEX_PATHS.map((source) => ({
      source,
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }));
  },
  async rewrites() {
    return API_URL ? [{ source: '/api/v1/:path*', destination: `${API_URL}/api/v1/:path*` }] : [];
  },
};

export default nextConfig;
