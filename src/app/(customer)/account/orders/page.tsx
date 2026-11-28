import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'My orders' };

export default function OrdersPage() {
  return (
    <PageStub
      title={'My orders'}
      description={'Ready-made and made-to-order purchases.'}
      plan="Batch 4"
    />
  );
}
