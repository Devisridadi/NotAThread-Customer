import type { Metadata } from 'next';
import { getCustomOrderDeliveries, getOrders } from '@/modules/orders';
import { getMyReviews, ReviewForm, type ReviewTarget } from '@/modules/reviews';
import { firstParam, getProductImages, type SearchParams } from '../../../_lib/cart-lines';

export const metadata: Metadata = { title: 'Write a review' };

export default async function NewReviewPage({ searchParams }: { searchParams: SearchParams }) {
  const [query, orders, customOrders, reviews] = await Promise.all([
    searchParams,
    getOrders(),
    getCustomOrderDeliveries(),
    getMyReviews(),
  ]);
  const delivered = [...orders, ...customOrders].filter((order) => order.status === 'delivered');
  const images = await getProductImages(delivered.flatMap((order) => order.items.map((item) => item.productId)));

  // Once the API exists, it returns this list (GET /reviews/eligible and the customer's own reviews).
  const targets: ReviewTarget[] = delivered.flatMap((order) =>
    order.items.map((item) => {
      // A custom order is reviewed as a whole, without a product.
      const productId = order.type === 'custom' ? null : item.productId;
      return {
        orderRef: order.ref,
        productId,
        name: item.nameSnapshot,
        image: (item.productId && images[item.productId]) || null,
        deliveredAt: order.deliveredAt,
        review: reviews.find((r) => r.orderId === order.id && r.productId === productId) ?? null,
      };
    }),
  );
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
