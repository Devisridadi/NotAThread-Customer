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
import { OrbitSeam } from '@/shared/ui/orbit-seam';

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
  // The planet comes first in the hero scenery, then the rocks.
  const bodies = hero.scenery.map((item) => item.image);
  const planet = bodies[0] ?? hero.horizon;
  const drift = (...picks: number[]) => picks.flatMap((pick) => bodies[pick] ?? []);

  return (
    <>
      <HeroSection content={hero} />
      <CollectionGrid collections={collections} heading={headings.collections} planet={planet} />
      <OrbitSeam side="left" bodies={drift(5, 2)} />
      <FeaturedProducts products={products} collections={collections} heading={headings.featured} backdrop={hero.backdrop} />
      <OrbitSeam side="right" bodies={drift(0, 3)} />
      <CustomiseSection content={content.customise} heading={headings.customise} />
      <OrbitSeam side="left" bodies={drift(6, 4)} />
      <StorySection story={content.story} />
      <ProcessSection paths={content.processPaths} heading={headings.process} />
      <OrbitSeam side="right" bodies={drift(8, 7)} />
      <GallerySection items={content.gallery} heading={headings.gallery} backdrop={hero.backdrop} />
      <OffersSection offers={content.offers} heading={headings.offers} accent={content.offerAccent} />
      <OrbitSeam side="left" bodies={drift(1, 3)} />
      <BulkSection content={content.bulk} heading={headings.bulk} pieces={content.gallery.filter((item) => item.cutout).map((item) => item.image)} />
      <Testimonials reviews={reviews} heading={headings.reviews} />
      <OrbitSeam side="right" bodies={drift(5, 2)} />
      <ContactSection settings={settings} heading={headings.contact} />
    </>
  );
}
