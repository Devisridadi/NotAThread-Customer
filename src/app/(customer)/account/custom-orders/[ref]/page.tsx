import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Custom order' };

export default async function CustomOrderDetailPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return (
    <PageStub
      title={`Custom order: ${ref}`}
      description={'Quotations, messages and progress.'}
      plan="Batch 5"
    />
  );
}
