import type { Review } from '@nat/contracts/entities';
import { Star } from 'lucide-react';
import { formatDate } from '@/shared/lib/format';

/** The published reviews of one product. */
export function ProductReviews({ reviews }: { reviews: Review[] }) {
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / (reviews.length || 1);

  return (
    <section aria-labelledby="product-reviews-title" className="space-y-4">
      <div>
        <h2 id="product-reviews-title" className="text-3xl font-semibold text-brand">
          Reviews
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {reviews.length === 0
            ? 'No reviews yet.'
            : `${average.toFixed(1)} out of 5 from ${reviews.length === 1 ? '1 review' : `${reviews.length} reviews`}`}
        </p>
      </div>
      {reviews.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-3xl border border-border bg-surface p-5">
              <p className="flex items-center gap-1 text-brand">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    className={`size-4 ${index < review.rating ? 'fill-current' : ''}`}
                  />
                ))}
                <span className="sr-only">{review.rating} out of 5</span>
              </p>
              <p className="mt-3 max-w-[65ch] text-sm">{review.body}</p>
              <p className="mt-3 text-xs text-text-muted">
                {review.userDisplayName} · {formatDate(review.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
