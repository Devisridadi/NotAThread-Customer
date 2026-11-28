import type { Metadata } from 'next';
import { CollectionGrid, FeaturedProducts, getCollections, getFeaturedProducts } from '@/modules/catalog';
import {
  ContactSection,
  getLandingContent,
  getSiteSettings,
  HeroSection,
  OffersSection,
  ProcessSection,
  StorySection,
} from '@/modules/content';
import { getFeaturedReviews, Testimonials } from '@/modules/reviews';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function LandingPage() {
  const [content, settings, collections, products, reviews] = await Promise.all([
    getLandingContent(),
    getSiteSettings(),
    getCollections(),
    getFeaturedProducts(),
    getFeaturedReviews(),
  ]);

  return (
    <>
      <HeroSection content={content.hero} collections={collections} />
      {/* Rises over the hero as the page scrolls. */}
      <div className="relative z-10 -mt-8 overflow-hidden rounded-t-[2rem] bg-bg">
        <CollectionGrid collections={collections} />
        <FeaturedProducts products={products} />
        <OffersSection offers={content.offers} />
        <ProcessSection steps={content.processSteps} />
        <StorySection story={content.story} />
        <Testimonials reviews={reviews} />
        <ContactSection settings={settings} />
      </div>
    </>
  );
}
