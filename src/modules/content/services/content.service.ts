import type { HeroContent, HeroScenery, LandingContent, Offer, SiteSettings } from '@nat/contracts/content/landing';
import { shopPaths } from '@nat/contracts/paths';
import { routes } from '@nat/contracts/routes';
import { cutout } from '@/shared/lib/photos';
import { publicGet } from '@/shared/lib/public-api';
import { LANDING_SECTIONS } from './landing-sections';
import { localImage as image } from './local-image';

/*
 * SAMPLE DATA. Replace the bodies with calls to GET /content/landing and GET /site-settings
 * once the API exists. Callers already treat these as async.
 */

/**
 * A decorative body placed on the backdrop artwork. The files are four times the placed size, so
 * they stay sharp on high-density screens and when the scene drifts them closer.
 */
function scenery(name: string, x: number, y: number, width: number, height: number): HeroScenery {
  return { image: image(`hero/scenery-hd/${name}.webp`, width * 4, height * 4, ''), x, y, width, height };
}

const LANDING: LandingContent = {
  hero: {
    logo: image('brand/logo.png', 1600, 903, 'Not a Thread'),
    tagline: 'Not Just a Thread, It’s Your Story.',
    cta: { label: 'Explore Collections', href: routes.landingCollections() },
    scrollCue: { label: 'Scroll to explore', href: routes.landingCollections() },
    highlights: [
      { icon: 'hand', label: 'Handmade with Care' },
      { icon: 'gem', label: 'Premium Quality' },
      // The mock-up says "Worldwide Shipping"; only local delivery is confirmed.
      { icon: 'truck', label: 'Local Delivery' },
    ],
    // All hero artwork is cut from the approved mock-up, then enlarged and sharpened for sharp
    // screens. The galaxy is a master at twice the artwork's size; visitors get screen-sized copies.
    backdrop: image('hero/galaxy-nebula-hd.jpg', 3344, 1882, ''),
    horizon: image('hero/scenery-hd/horizon.webp', 2100, 932, ''),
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
  // Baked from the hero backdrop: no planet, and softer highlights.
  sky: image('hero/galaxy-sky-v2.jpg', 1672, 941, ''),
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
  ...LANDING_SECTIONS,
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
  subtitle: 'Browse handmade pieces, follow your requests and manage your account.',
  primaryCta: { label: 'Continue shopping', href: routes.customerProducts.list() },
  secondaryCta: { label: 'My orders', href: routes.orders.list() },
  image: cutout('wedding-monogram', 'Tufted couple monogram with a floral border'),
};

export async function getHomeHero(): Promise<HeroContent> {
  return HOME_HERO;
}

/** Offers the admin chose to show on the landing page or the customer home page (none when there is no backend). */
export async function getOffers(placement: 'landing' | 'home'): Promise<Offer[]> {
  return (await publicGet<Offer[]>(`${shopPaths.offers}?placement=${placement}`, ['offers']))?.data ?? [];
}

export async function getLandingContent(): Promise<LandingContent> {
  return { ...LANDING, offers: await getOffers('landing') };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return SETTINGS;
}
