import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Request a custom piece' };

export default function NewCustomOrderPage() {
  return (
    <PageStub
      title={'Request a custom piece'}
      description={'Requirements and reference photos.'}
      plan="Batch 5"
    />
  );
}
