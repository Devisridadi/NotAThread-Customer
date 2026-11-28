import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Collection' };

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageStub
      title={`Collection: ${slug}`}
      description={'Subcategories and products in this collection.'}
      plan="Batch 2"
    />
  );
}
