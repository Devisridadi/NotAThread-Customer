import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductsByIds } from '@/modules/catalog';
import { getDeliveryRecord, getOrder, OrderDetail, OrderPoller } from '@/modules/orders';
import { getReviewTargets, ItemReviewLink } from '@/modules/reviews';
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
  const [images, products, targets] = await Promise.all([getProductImages(ids), getProductsByIds(ids.filter((id): id is string => id !== null)), getReviewTargets()]);
  const delivery = getDeliveryRecord(order);
  const needsProduction = products.some((product) => product.fulfilmentType === 'made_to_order');
  const delivered = order.status === 'delivered' ? order.items.filter((item) => item.productId !== null) : [];
  const itemExtras = Object.fromEntries(
    delivered.map((item) => [
      item.id,
      <ItemReviewLink
        key={item.id}
        orderRef={order.ref}
        productId={item.productId ?? ''}
        review={targets.find((target) => target.orderId === order.id && target.productId === item.productId)?.review ?? null}
      />,
    ]),
  );

  return (
    <>
      {/* The order moves on its own: look again every minute while it is open. */}
      <OrderPoller active={order.status !== 'delivered' && order.status !== 'cancelled'} />
      <OrderDetail
        order={order}
        images={images}
        needsProduction={needsProduction}
        delivery={delivery}
        itemExtras={itemExtras}
      />
    </>
  );
}
