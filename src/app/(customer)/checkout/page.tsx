import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Checkout' };

export default function CheckoutPage() {
  return (
    <PageStub
      title={'Checkout'}
      description={'Address, delivery charge, offers and Cash on Delivery.'}
      plan="Batch 4"
    />
  );
}
