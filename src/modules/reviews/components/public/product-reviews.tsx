import type { ProductReviewList } from '@nat/contracts/reviews';
import { Star } from 'lucide-react';
import Image from 'next/image';
import { formatDate } from '@/shared/lib/format';

/** Published reviews: of one product, or the ones chosen for a page. */
export function ProductReviews({ list, title = 'Reviews' }: { list: ProductReviewList; title?: string }) {
  const { reviews, average, count } = list;

  return (
    <section aria-labelledby="product-reviews-title" className="space-y-4">
      <div>
        <h2 id="product-reviews-title" className="text-3xl font-semibold text-brand">
          {title}
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {count === 0 || average === null
            ? 'No reviews yet.'
            : `${average.toFixed(1)} out of 5 from ${count === 1 ? '1 review' : `${count} reviews`}`}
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
              <p className="mt-3 max-w-[65ch] whitespace-pre-line break-words text-sm">{review.body}</p>
              {review.images.length > 0 && (
                <ul aria-label="Photos from this review" className="mt-3 flex flex-wrap gap-2">
                  {review.images.map((file) => (
                    <li key={file.id}>
                      <Image
                        src={file.url}
                        alt={file.alt ?? 'Photo from a review'}
                        width={96}
                        height={96}
                        // Served only while the review is approved, so it is not copied by the optimiser.
                        unoptimized
                        className="size-24 rounded-xl border border-border object-cover"
                      />
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-text-muted">
                {review.userDisplayName}
                {review.createdAt && ` · ${formatDate(review.createdAt)}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
