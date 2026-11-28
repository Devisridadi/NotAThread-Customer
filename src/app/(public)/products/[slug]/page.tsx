import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Product' };

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageStub
      title={`Product: ${slug}`}
      description={'Images, variants, price, availability, customisation and reviews.'}
      plan="Batch 2"
    />
  );
}
