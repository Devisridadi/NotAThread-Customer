import type { Metadata } from 'next';
import { CartView, getCart } from '@/modules/cart';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Cart' };

export default async function CartPage() {
  const cart = await getCart();

  return (
    <>
      <PageHeader title="Cart" description="Check your items and quantities." />
      {/* A new key shows the server's cart again after the page is refreshed (for example after sign-in). */}
      <CartView key={cart.lines.map((line) => `${line.id}:${line.quantity}`).join()} cart={cart} />
    </>
  );
}
