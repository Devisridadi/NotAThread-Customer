import type { Metadata } from 'next';
import { getOrders } from '@/modules/orders';
import { ReviewForm, type ReviewTarget } from '@/modules/reviews';
import { getProductImages } from '../../../_lib/cart-lines';

export const metadata: Metadata = { title: 'Write a review' };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? null;

export default async function NewReviewPage({ searchParams }: Props) {
  const [query, orders] = await Promise.all([searchParams, getOrders()]);
  const delivered = orders.filter((order) => order.status === 'delivered');
  const images = await getProductImages(delivered.flatMap((order) => order.items.map((item) => item.productId)));

  // Once the API exists, GET /reviews/eligible returns this list without items already reviewed.
  const targets: ReviewTarget[] = delivered.flatMap((order) =>
    order.items.map((item) => ({
      orderRef: order.ref,
      productId: item.productId,
      name: item.nameSnapshot,
      image: images[item.productId] ?? null,
      deliveredAt: order.deliveredAt,
    })),
  );
  const orderRef = first(query.order);

  return <ReviewForm targets={targets} requested={orderRef ? { orderRef, productId: first(query.product) } : null} />;
}
