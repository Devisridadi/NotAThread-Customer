import type { HeroContent, HeroScenery, LandingContent, SiteSettings } from '@nat/contracts/content/landing';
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

/** A decorative body placed on the backdrop artwork (files are twice the placed size). */
function scenery(name: string, x: number, y: number, width: number, height: number): HeroScenery {
  return { image: image(`hero/scenery/${name}.webp`, width * 2, height * 2, ''), x, y, width, height };
}

const LANDING: LandingContent = {
  hero: {
    logo: image('brand/logo.png', 1600, 903, 'Not a Thread'),
    tagline: 'Tufted with Love, Crafted for You',
    cta: { label: 'Explore Collections', href: routes.landingCollections() },
    scrollCue: { label: 'Scroll to explore', href: routes.landingCollections() },
    highlights: [
      { icon: 'hand', label: 'Handmade with Care' },
      { icon: 'gem', label: 'Premium Quality' },
      // The mock-up says "Worldwide Shipping"; only local delivery is confirmed.
      { icon: 'truck', label: 'Local Delivery' },
    ],
    // All hero artwork is cut from the approved mock-up.
    backdrop: image('hero/galaxy-nebula.jpg', 2508, 1412, ''),
    horizon: image('hero/scenery/horizon.webp', 1050, 466, ''),
    orbiters: [
      image('hero/orbit/wave-rug.webp', 660, 423, ''),
      image('hero/orbit/portrait-tile.webp', 666, 573, ''),
      image('hero/orbit/violet-bloom.webp', 591, 474, ''),
      image('hero/orbit/ruby-bloom.webp', 684, 450, ''),
    ],
    scenery: [
      scenery('planet', 332, 170, 117, 117),
      scenery('rock-1', 136, 228, 53, 51),
      scenery('rock-2', 488, 694, 34, 37),
      scenery('rock-3', 694, 668, 40, 36),
      scenery('rock-4', 1518, 229, 46, 44),
      scenery('rock-5', 1619, 472, 62, 62),
      scenery('rock-6', 1484, 662, 53, 49),
      scenery('rock-7', 1388, 786, 37, 38),
      scenery('rock-8', 1002, 917, 63, 48),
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
