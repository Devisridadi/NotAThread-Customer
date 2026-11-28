import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductsByIds } from '@/modules/catalog';
import { getOrder, OrderDetail } from '@/modules/orders';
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
  const [images, products] = await Promise.all([getProductImages(ids), getProductsByIds(ids)]);
  const needsProduction = products.some((product) => product.fulfilmentType === 'made_to_order');

  return <OrderDetail order={order} images={images} needsProduction={needsProduction} />;
}
