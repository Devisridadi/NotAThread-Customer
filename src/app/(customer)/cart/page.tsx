import type { Metadata } from 'next';
import { CartView } from '@/modules/cart';
import { PageHeader } from '@/shared/ui/page-header';
import { getCartLines } from '../_lib/cart-lines';

export const metadata: Metadata = { title: 'Cart' };

export default async function CartPage() {
  const lines = await getCartLines();

  return (
    <>
      <PageHeader title="Cart" description="Check your items and quantities." />
      <CartView lines={lines} />
    </>
  );
}
