import type { FeaturedReview, SectionHeading as Heading } from '@nat/contracts/content/landing';
import { Star } from 'lucide-react';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

function Rating({ rating }: { rating: FeaturedReview['rating'] }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-1.5 text-hero-peach">
      {Array.from({ length: rating }, (_, index) => (
        <Star key={index} aria-hidden="true" className="size-5 fill-current" />
      ))}
    </span>
  );
}

function Author({ review }: { review: FeaturedReview }) {
  return (
    <figcaption className="text-sm">
      <strong className="block font-semibold">{review.userDisplayName}</strong>
      <span className="text-hero-lavender">{review.productName}</span>
    </figcaption>
  );
}

/** The first review is shown large, with its picture when it has one. */
export function Testimonials({ reviews, heading }: { reviews: FeaturedReview[]; heading: Heading }) {
  const [first, ...rest] = reviews;
  if (!first) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`border-t border-hero-peach/25 bg-hero-plum ${SECTION_SPACE}`}>
      <div className={SHELL}>
        <SectionHeading id="reviews-title" heading={heading} centred />
        <div className={`mt-12 grid items-center gap-12 ${first.image ? 'lg:grid-cols-[5fr_6fr]' : ''}`}>
          {first.image && (
            <PhotoFrame
              image={first.image}
              sizes="(min-width: 1024px) 34rem, 90vw"
              className="mx-auto aspect-square w-full max-w-[26rem] rounded-full"
            />
          )}
          <div className="flex flex-col gap-8">
            <figure className="flex flex-col gap-6">
              <Rating rating={first.rating} />
              <blockquote className={`${SERIF} text-[clamp(1.75rem,min(3vw,5.5vh),2.25rem)] italic leading-snug`}>
                “{first.body}”
              </blockquote>
              <Author review={first} />
            </figure>
            {rest.length > 0 && (
              <ul className="grid gap-8 border-t border-hero-lavender/45 pt-8 sm:grid-cols-2">
                {rest.map((review) => (
                  <li key={review.id}>
                    <figure className="flex flex-col gap-3">
                      <Rating rating={review.rating} />
                      <blockquote className="text-sm leading-relaxed text-hero-sand/80">“{review.body}”</blockquote>
                      <Author review={review} />
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
