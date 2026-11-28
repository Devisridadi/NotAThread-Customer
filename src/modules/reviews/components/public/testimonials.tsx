import type { FeaturedReview } from '@nat/contracts/content/landing';
import { Star } from 'lucide-react';
import { Section } from '@/shared/ui/section';

export function Testimonials({ reviews }: { reviews: FeaturedReview[] }) {
  if (reviews.length === 0) return null;

  return (
    <Section id="reviews" eyebrow="Sample reviews" title="What customers say" muted>
      <ul className="grid gap-5 md:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id}>
            <figure className="flex h-full flex-col justify-between rounded-3xl border border-border bg-surface p-7">
              <div>
                <div role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-1 text-accent">
                  {Array.from({ length: review.rating }, (_, i) => (
                    <Star key={i} aria-hidden="true" className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 font-display text-xl italic">“{review.body}”</blockquote>
              </div>
              <figcaption className="mt-6 border-t border-border pt-4 text-sm">
                <span className="block font-semibold">{review.userDisplayName}</span>
                <span className="text-text-muted">{review.productName}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
