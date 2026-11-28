import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Bulk order enquiry' };

export default function NewBulkOrderPage() {
  return (
    <PageStub
      title={'Bulk order enquiry'}
      description={'Quantity, requirements and timing.'}
      plan="Batch 5"
    />
  );
}
