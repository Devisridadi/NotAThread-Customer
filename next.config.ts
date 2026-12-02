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

// Pictures served from a CDN (Cloudflare R2) are allowed by their address. Locally they come from the API.
const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE_URL;
const assetPattern = ASSET_BASE?.startsWith('http')
  ? [{ protocol: new URL(ASSET_BASE).protocol.replace(':', '') as 'http' | 'https', hostname: new URL(ASSET_BASE).hostname }]
  : [];

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  // 85 is for the large hero galaxy, which shows compression easily; 75 is the default elsewhere.
  images: { qualities: [75, 85], remotePatterns: assetPattern },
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
