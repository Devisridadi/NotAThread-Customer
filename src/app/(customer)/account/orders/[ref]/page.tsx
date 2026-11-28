import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Order' };

export default async function OrderDetailPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return (
    <PageStub
      title={`Order: ${ref}`}
      description={'Status history, payments, receipt and cancellation.'}
      plan="Batch 4"
    />
  );
}
