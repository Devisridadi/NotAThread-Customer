import type { Review, Uuid } from '@nat/contracts/entities';
import type { ReviewStatus } from '@nat/contracts/enums';
import { routes } from '@nat/contracts/routes';
import { Star } from 'lucide-react';
import Link from 'next/link';

const NOTES: Record<ReviewStatus, string> = {
  pending: 'Your review is waiting for approval.',
  approved: 'Your review is published.',
  rejected: 'Your review was not published.',
  hidden: 'Your review is not shown.',
};

interface ItemReviewLinkProps {
  orderRef: string;
  /** Null for a custom order. */
  productId: Uuid | null;
  review: Review | null;
}

/** What a customer can do about the review of one delivered item. */
export function ItemReviewLink({ orderRef, productId, review }: ItemReviewLinkProps) {
  const query = new URLSearchParams({ order: orderRef, ...(productId && { product: productId }) });
  const editable = !review || review.status === 'pending';

  return (
    <div className="flex flex-wrap items-center gap-x-4 text-sm">
      {review && <span className="text-text-muted">{NOTES[review.status]}</span>}
      {editable && (
        <Link
          href={`${routes.account.newReview()}?${query}`}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline underline-offset-4"
        >
          <Star aria-hidden="true" className="size-4" />
          {review ? 'Edit your review' : 'Write a review'}
        </Link>
      )}
    </div>
  );
}
