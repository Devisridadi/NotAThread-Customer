import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'My custom orders' };

export default function CustomOrdersPage() {
  return (
    <PageStub
      title={'My custom orders'}
      description={'Custom and bulk requests.'}
      plan="Batch 5"
    />
  );
}
