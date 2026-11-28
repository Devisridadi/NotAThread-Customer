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
import { ThreadEnd, ThreadRun, ThreadSeam } from '@/shared/ui/yarn-thread';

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
  // The planet comes first in the hero scenery.
  const planet = hero.scenery[0]?.image ?? hero.horizon;

  return (
    <>
      <HeroSection content={hero} />
      {/* One thread runs from under the hero down the page, switching sides between sections. */}
      <ThreadSeam from="centre" />
      <ThreadRun side="left">
        <CollectionGrid collections={collections} heading={headings.collections} planet={planet} />
      </ThreadRun>
      <ThreadSeam from="left" />
      <ThreadRun side="right">
        <FeaturedProducts products={products} collections={collections} heading={headings.featured} />
      </ThreadRun>
      <ThreadSeam from="right" />
      <ThreadRun side="left">
        <CustomiseSection content={content.customise} heading={headings.customise} />
      </ThreadRun>
      <ThreadSeam from="left" />
      <ThreadRun side="right">
        <StorySection story={content.story} />
      </ThreadRun>
      <ThreadSeam from="right" />
      <ThreadRun side="left">
        <ProcessSection paths={content.processPaths} heading={headings.process} />
      </ThreadRun>
      <ThreadSeam from="left" />
      <ThreadRun side="right">
        <GallerySection items={content.gallery} heading={headings.gallery} />
      </ThreadRun>
      <ThreadSeam from="right" />
      <ThreadRun side="left">
        <OffersSection offers={content.offers} heading={headings.offers} accent={content.offerAccent} />
      </ThreadRun>
      <ThreadSeam from="left" />
      <ThreadRun side="right">
        <BulkSection content={content.bulk} heading={headings.bulk} pieces={content.gallery.filter((item) => item.cutout).map((item) => item.image)} />
      </ThreadRun>
      <ThreadSeam from="right" />
      <ThreadRun side="left">
        <Testimonials reviews={reviews} heading={headings.reviews} />
      </ThreadRun>
      <ThreadSeam from="left" />
      <ThreadRun side="right">
        <ContactSection settings={settings} heading={headings.contact} />
      </ThreadRun>
      <ThreadEnd from="right" />
    </>
  );
}
