import type { HeroContent, LandingContent, SiteSettings } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA. Replace the bodies with calls to GET /content/landing and GET /site-settings
 * once the API exists. Callers already treat these as async.
 */

/** Local stand-in for an uploaded file. `path` is relative to public/images. */
function image(path: string, width: number, height: number, alt: string): FileRef {
  const extension = path.slice(path.lastIndexOf('.') + 1);
  const mimeType = `image/${extension === 'jpg' ? 'jpeg' : extension}`;
  return { id: `image-${path}`, url: `/images/${path}`, mimeType, width, height, alt };
}

const LANDING: LandingContent = {
  hero: {
    logo: image('brand/logo.png', 1600, 903, 'Not a Thread'),
    tagline: 'Not just thread. A piece of your story.',
    cta: { label: 'Explore Collections', href: routes.landingCollections() },
    scrollCue: { label: 'Scroll', href: routes.landingCollections() },
    highlights: ['Handcrafted', 'Custom made', 'Unique creations'],
    backdrop: image('hero/galaxy.jpg', 3200, 1794, ''),
    backdropFocus: { x: 0.501, y: 0.409 },
    cutouts: [
      { collectionSlug: 'wedding', image: image('hero/orbit/wedding.webp', 532, 484, '') },
      { collectionSlug: 'pet-portraits', image: image('hero/orbit/pet-portraits.webp', 376, 532, '') },
      { collectionSlug: 'custom-rugs', image: image('hero/orbit/custom-rugs.webp', 532, 358, '') },
      { collectionSlug: 'custom-portraits', image: image('hero/orbit/custom-portraits.webp', 379, 532, '') },
      // TEMPORARY drawn placeholder until a gift hamper cut-out is supplied.
      { collectionSlug: 'gift-hampers', image: image('hero/orbit/placeholder-gift-hamper.webp', 438, 459, '') },
    ],
  },
  offers: [
    {
      id: 'sample-offer-1',
      title: 'First order offer',
      description: 'Placeholder for a first-order discount set by the admin.',
      code: 'SAMPLE10',
      endsAt: null,
    },
    {
      id: 'sample-offer-2',
      title: 'Free delivery offer',
      description: 'Placeholder for a free-delivery promotion set by the admin.',
      code: null,
      endsAt: null,
    },
  ],
  processSteps: [
    { title: 'Share your idea', body: 'Describe what you want and add reference photos.' },
    { title: 'Get a quotation', body: 'We review your request and send you a price to accept or reject.' },
    { title: 'We make it by hand', body: 'Your piece is tufted, finished and quality checked.' },
    { title: 'Delivered to you', body: 'Follow each stage from your account until it arrives.' },
  ],
  story: {
    eyebrow: 'Our story',
    title: 'Every thread has a story',
    paragraphs: [
      'Not a Thread began with a simple belief: the objects inside our homes should carry warmth, memory and human touch.',
      'We turn ordinary yarn into handmade art: wedding keepsakes, soulful pet portraits, expressive tufted rugs and heirloom gift hampers.',
    ],
    highlights: [
      { title: 'Personalised', body: 'Names, colours, sizes and designs chosen by you.' },
      { title: 'Handmade', body: 'Crafted individually rather than mass produced.' },
      { title: 'Local', body: 'Serving Visakhapatnam and Anakapalli first.' },
    ],
    image: photo('studio-craft', 1200, 896, 'Hands trimming a tufted rug on a wooden frame beside yarn cones'),
  },
};

const SETTINGS: SiteSettings = {
  whatsappE164: null,
  phoneE164: null,
  email: null,
  instagramUrl: null,
  serviceAreas: ['Visakhapatnam', 'Anakapalli'],
};

const HOME_HERO: HeroContent = {
  eyebrow: 'Welcome back',
  title: 'Pick up where you left off',
  subtitle: 'Placeholder for the signed-in home banner.',
  primaryCta: { label: 'Continue shopping', href: routes.products.list() },
  secondaryCta: { label: 'My orders', href: routes.orders.list() },
  image: null,
};

export async function getHomeHero(): Promise<HeroContent> {
  return HOME_HERO;
}

export async function getLandingContent(): Promise<LandingContent> {
  return LANDING;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return SETTINGS;
}
