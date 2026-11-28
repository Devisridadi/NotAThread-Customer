import type { Metadata, Viewport } from 'next';
import { CollectionGrid, FeaturedProducts, getCollections, getFeaturedProducts } from '@/modules/catalog';
import {
  BulkSection,
  ContactSection,
  CustomiseSection,
  GallerySection,
  getLandingContent,
  getSiteSettings,
  HeroSection,
  OffersSection,
  ProcessSection,
  StorySection,
} from '@/modules/content';
import { getFeaturedReviews, Testimonials } from '@/modules/reviews';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** The browser bar takes the hero black. A meta tag cannot read the CSS token. */
export const viewport: Viewport = { themeColor: '#18171c' };

export default async function LandingPage() {
  const [content, settings, collections, products, reviews] = await Promise.all([
    getLandingContent(),
    getSiteSettings(),
    getCollections(),
    getFeaturedProducts(),
    getFeaturedReviews(),
  ]);
  const { headings, hero } = content;
  const planet = hero.scenery[0]?.image ?? hero.horizon;

  return (
    <>
      <HeroSection content={hero} />
      <CollectionGrid collections={collections} heading={headings.collections} backdrop={hero.backdrop} planet={planet} />
      <FeaturedProducts products={products} collections={collections} heading={headings.featured} />
      <CustomiseSection content={content.customise} heading={headings.customise} backdrop={hero.backdrop} />
      <StorySection story={content.story} />
      <ProcessSection paths={content.processPaths} heading={headings.process} />
      <GallerySection items={content.gallery} heading={headings.gallery} backdrop={hero.backdrop} />
      <OffersSection offers={content.offers} heading={headings.offers} accent={content.offerAccent} />
      <BulkSection content={content.bulk} heading={headings.bulk} backdrop={hero.backdrop} />
      <Testimonials reviews={reviews} heading={headings.reviews} />
      <ContactSection settings={settings} heading={headings.contact} />
    </>
  );
}
