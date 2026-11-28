import type { MetadataRoute } from 'next';
import { siteConfig } from '@/shared/lib/site-config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/account', '/home', '/cart', '/checkout', '/custom-orders', '/bulk-orders'],
    },
    sitemap: new URL('/sitemap.xml', siteConfig.url).toString(),
  };
}
