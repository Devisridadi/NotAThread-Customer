// An explicit URL wins; on Vercel the production domain is used; otherwise local development.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:3000');

export const siteConfig = {
  name: 'Not a Thread',
  description:
    'Handmade tufted wedding pieces, custom frames, pet portraits, mini crafts and rugs, made in Visakhapatnam and Anakapalli and delivered worldwide.',
  url: siteUrl,
} as const;
