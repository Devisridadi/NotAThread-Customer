import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductsByIds } from '@/modules/catalog';
import { getDeliveryRecord, getOrder, OrderDetail } from '@/modules/orders';
import { getMyReviews, ItemReviewLink } from '@/modules/reviews';
import { getProductImages } from '../../../_lib/cart-lines';

type Props = { params: Promise<{ ref: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const order = await getOrder((await params).ref);
  return { title: order ? `Order ${order.ref}` : 'Order not found' };
}

export default async function OrderDetailPage({ params }: Props) {
  const order = await getOrder((await params).ref);
  if (!order) notFound();

  const ids = order.items.map((item) => item.productId);
  const [images, products, delivery, reviews] = await Promise.all([
    getProductImages(ids),
    getProductsByIds(ids),
    getDeliveryRecord(order.ref),
    getMyReviews(),
  ]);
  const needsProduction = products.some((product) => product.fulfilmentType === 'made_to_order');
  const delivered = order.status === 'delivered' ? order.items : [];
  const itemExtras = Object.fromEntries(
    delivered.map((item) => [
      item.id,
      <ItemReviewLink
        key={item.id}
        orderRef={order.ref}
        productId={item.productId}
        review={reviews.find((r) => r.orderId === order.id && r.productId === item.productId) ?? null}
      />,
    ]),
  );

  return (
    <OrderDetail
      order={order}
      images={images}
      needsProduction={needsProduction}
      delivery={delivery}
      itemExtras={itemExtras}
    />
  );
}
