import type { Metadata, Viewport } from 'next';
import { CollectionGrid, FeaturedProducts, getCollections, getFeaturedProducts, getProductsByIds } from '@/modules/catalog';
import {
  BulkSection,
  ContactSection,
  CustomiseSection,
  getLandingContent,
  getLandingSaved,
  getSiteSettings,
  HeroSection,
  OffersSection,
  ProcessSection,
  StorySection,
} from '@/modules/content';
import { getFeaturedReviews, Testimonials } from '@/modules/reviews';
import { FlightCraft } from '@/shared/ui/flight-craft';
import { FlightEnd, FlightStop } from '@/shared/ui/flight-path';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** The browser bar takes the hero black. A meta tag cannot read the CSS token. */
export const viewport: Viewport = { themeColor: '#18171c' };

export default async function LandingPage() {
  const [content, picks, settings, allCollections, featured, reviews] = await Promise.all([
    getLandingContent(),
    getLandingSaved(),
    getSiteSettings(),
    getCollections(),
    getFeaturedProducts(),
    getFeaturedReviews(),
  ]);
  // What the admin picked, in the admin's order; without picks, every collection and the featured pieces.
  const chosen = picks.landingCollectionIds.flatMap((id) => allCollections.find((item) => item.id === id) ?? []);
  const collections = chosen.length > 0 ? chosen : allCollections;
  const picked = await getProductsByIds(picks.landingProductIds);
  const products = picked.length > 0 ? picked : featured;
  const { headings, hero } = content;
  // The planet comes first in the hero scenery.
  const planet = hero.scenery[0]?.image ?? hero.horizon;

  return (
    <>
      <HeroSection content={hero} />
      {/* A saucer flies from under the hero down the page, switching sides between sections. */}
      <FlightCraft />
      <FlightStop side="left">
        <CollectionGrid collections={collections} heading={headings.collections} planet={planet} />
      </FlightStop>
      <FlightStop side="right">
        <FeaturedProducts products={products} collections={collections} heading={headings.featured} />
      </FlightStop>
      <FlightStop side="left">
        <CustomiseSection content={content.customise} heading={headings.customise} settings={settings} />
      </FlightStop>
      <FlightStop side="right">
        {/* The story and the two paths are left off phones. */}
        <div className="max-md:hidden">
          <StorySection story={content.story} />
        </div>
      </FlightStop>
      <FlightStop side="left">
        <div className="max-md:hidden">
          <ProcessSection paths={content.processPaths} heading={headings.process} />
        </div>
      </FlightStop>
      {content.offers.length > 0 && (
        <FlightStop side="right">
          <OffersSection offers={content.offers} heading={headings.offers} accent={content.offerAccent} />
        </FlightStop>
      )}
      <FlightStop side="left">
        <BulkSection content={content.bulk} heading={headings.bulk} pieces={content.gallery.filter((item) => item.cutout).map((item) => item.image)} />
      </FlightStop>
      <FlightStop side="right">
        <Testimonials reviews={reviews} heading={headings.reviews} />
      </FlightStop>
      <FlightStop side="left">
        <ContactSection settings={settings} heading={headings.contact} />
      </FlightStop>
      <FlightEnd />
    </>
  );
}
