import type { FeaturedReview, SectionHeading as Heading } from '@nat/contracts/content/landing';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SHELL } from '@/shared/ui/theme';
import { ReviewCarousel } from './review-carousel';

/** Reviews on a 3D ring that follows the mouse, about one screen tall. */
export function Testimonials({ reviews, heading }: { reviews: FeaturedReview[]; heading: Heading }) {
  if (reviews.length === 0) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative">
      <div className={`flex h-[max(38rem,100svh)] flex-col pb-8 pt-[max(5rem,9vh)] ${SHELL}`}>
        <SectionHeading id="reviews-title" heading={heading} centred />
        <ReviewCarousel reviews={reviews} />
      </div>
    </section>
  );
}
