import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Shop' };

export default function ProductsPage() {
  return (
    <PageStub
      title={'Shop'}
      description={'Search, filters, sorting and the product grid.'}
      plan="Batch 2"
    />
  );
}
