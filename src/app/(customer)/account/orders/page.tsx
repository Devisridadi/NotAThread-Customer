import type { Metadata } from 'next';
import { getOrders, OrderList } from '@/modules/orders';
import { PageHeader } from '@/shared/ui/page-header';
import { getProductImages } from '../../_lib/cart-lines';

export const metadata: Metadata = { title: 'My orders' };

export default async function OrdersPage() {
  const orders = await getOrders();
  const images = await getProductImages(orders.flatMap((order) => order.items.map((item) => item.productId)));

  return (
    <>
      <PageHeader title="My orders" description="Ready-made and made-to-order purchases." />
      <div className="max-w-3xl">
        <OrderList orders={orders} images={images} />
      </div>
    </>
  );
}
