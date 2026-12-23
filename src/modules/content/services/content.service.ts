/** Server components: page content and business details. What the admin has not changed keeps the website's own. */
import { DEFAULT_HOME, DEFAULT_LANDING, DEFAULT_SITE } from '@nat/contracts/content/defaults';
import type { HeroContent, HeroScenery, LandingContent, Offer, SiteSettings } from '@nat/contracts/content/landing';
import type { HomeSaved, LandingSaved, PublishedHome, PublishedLanding } from '@nat/contracts/content/site';
import { shopPaths } from '@nat/contracts/paths';
import { routes } from '@nat/contracts/routes';
import { cutout } from '@/shared/lib/photos';
import { publicGet } from '@/shared/lib/public-api';
import { LANDING_FIXED } from './landing-sections';
import { localImage as image } from './local-image';
import { pictureSrc, toFile } from './saved-picture';

/**
 * A decorative body placed on the backdrop artwork. The files are four times the placed size, so
 * they stay sharp on high-density screens and when the scene drifts them closer.
 */
function scenery(name: string, x: number, y: number, width: number, height: number): HeroScenery {
  return { image: image(`hero/scenery-hd/${name}.webp`, width * 4, height * 4, ''), x, y, width, height };
}

const HERO_ART: LandingContent['hero'] = {
    logo: image('brand/logo-v2.png', 1451, 1024, 'Not a Thread: handmade custom tufted rugs, wall art and gifts'),
    tagline: 'Not Just a Thread, It’s Your Story.',
    cta: { label: 'Explore Collections', href: routes.landingCollections() },
    scrollCue: { label: 'Scroll to explore', href: routes.landingCollections() },
    highlights: [
      { icon: 'hand', label: 'Handmade with Care' },
      { icon: 'gem', label: 'Premium Quality' },
      { icon: 'truck', label: 'Worldwide Shipping' },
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
  };

/** The galaxy behind the sections below the hero: baked from the hero backdrop, without the planet. */
const SKY = image('hero/galaxy-sky-v2.jpg', 1672, 941, '');

export async function getLandingSaved(): Promise<LandingSaved> {
  return (await publicGet<PublishedLanding>(shopPaths.content.landing, ['content']))?.data.saved ?? DEFAULT_LANDING;
}

export async function getHomeSaved(): Promise<HomeSaved> {
  return (await publicGet<PublishedHome>(shopPaths.content.home, ['content']))?.data.saved ?? DEFAULT_HOME;
}

/** Offers the page content picked, or else those the admin marked for the page (none when there is no backend). */
export async function getOffers(placement: 'landing' | 'home', ids: string[] = []): Promise<Offer[]> {
  const picked = ids.length > 0 ? `&ids=${ids.join(',')}` : '';
  return (await publicGet<Offer[]>(`${shopPaths.offers}?placement=${placement}${picked}`, ['offers']))?.data ?? [];
}

export async function getLandingContent(): Promise<LandingContent> {
  const saved = await getLandingSaved();
  const { hero, customise, story } = saved;
  const highlight = (index: number) => ({ ...HERO_ART.highlights[index]!, label: hero.highlights[index]! });
  return {
    hero: { ...HERO_ART, tagline: hero.tagline, cta: { ...HERO_ART.cta, label: hero.ctaLabel }, highlights: [highlight(0), highlight(1), highlight(2)] },
    sky: SKY,
    headings: saved.headings,
    customise: {
      steps: customise.steps.map((step) => ({ ...step, examples: step.examples.split(',').map((item) => item.trim()).filter(Boolean) })),
      cta: { label: customise.ctaLabel, href: routes.customOrders.new() },
      images: [toFile(customise.pictures.tall), toFile(customise.pictures.round)],
      accent: toFile(customise.pictures.floating, ''),
    },
    story: {
      eyebrow: story.label,
      title: story.headline.join(' '),
      headline: story.headline,
      paragraphs: story.text.split(/\n\s*\n/).filter(Boolean),
      pullQuote: LANDING_FIXED.pullQuote,
      frames: LANDING_FIXED.storyFrames,
      portrait: { src: pictureSrc(story.portrait), alt: story.portrait.alt },
      pictures: story.pictures.map((item) => ({ src: pictureSrc(item.picture), title: item.title })),
    },
    processPaths: LANDING_FIXED.processPaths,
    gallery: LANDING_FIXED.gallery,
    offers: await getOffers('landing', saved.landingOfferIds),
    offerAccent: LANDING_FIXED.offerAccent,
    bulk: LANDING_FIXED.bulk,
  };
}

/** Empty details show as "to be added": none are ever made up. */
export async function getSiteSettings(): Promise<SiteSettings> {
  return (await publicGet<SiteSettings>(shopPaths.siteSettings, ['content']))?.data ?? DEFAULT_SITE;
}

export async function getHomeHero(): Promise<HeroContent> {
  const { home } = await getHomeSaved();
  return {
    eyebrow: home.eyebrow,
    title: home.title,
    subtitle: home.subtitle,
    primaryCta: { label: home.primaryCtaLabel, href: routes.customerProducts.list() },
    secondaryCta: home.secondaryCtaLabel ? { label: home.secondaryCtaLabel, href: routes.orders.list() } : null,
    image: cutout('wedding-monogram', 'Tufted couple monogram with a floral border'),
  };
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 81 ---
//       cta: { label: customise.ctaLabel, href: routes.auth.loginThen(routes.customOrders.new()) },
