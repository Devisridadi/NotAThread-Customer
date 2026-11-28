import type { Metadata } from 'next';
import { CartView } from '@/modules/cart';
import { PageHeader } from '@/shared/ui/page-header';
import { firstParam, getCartLines, type SearchParams } from '../_lib/cart-lines';

export const metadata: Metadata = { title: 'Cart' };

export default async function CartPage({ searchParams }: { searchParams: SearchParams }) {
  const lines = await getCartLines(firstParam((await searchParams).sample));

  return (
    <>
      <PageHeader title="Cart" description="Check your items and quantities." />
      <CartView key={lines.map((line) => String(line.available)).join()} lines={lines} />
    </>
  );
}
