import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Cart' };

export default function CartPage() {
  return (
    <PageStub
      title={'Cart'}
      description={'Items, quantities and subtotal.'}
      plan="Batch 4"
    />
  );
}
