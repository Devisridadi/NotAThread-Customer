import type { Metadata } from 'next';
import { getReviewTargets, ReviewForm } from '@/modules/reviews';
import { firstParam, type SearchParams } from '../../../_lib/cart-lines';

export const metadata: Metadata = { title: 'Write a review' };

export default async function NewReviewPage({ searchParams }: { searchParams: SearchParams }) {
  const [query, targets] = await Promise.all([searchParams, getReviewTargets()]);
  const orderRef = firstParam(query.order);
  const productId = firstParam(query.product);

  return (
    <ReviewForm
      key={`${orderRef}:${productId}`}
      targets={targets}
      requested={orderRef ? { orderRef, productId } : null}
    />
  );
}
