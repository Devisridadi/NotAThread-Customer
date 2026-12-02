import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getCollections, getNewProducts, searchProducts, ShopView } from '@/modules/catalog';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'All pieces' };

export default async function CustomerAllPiecesPage() {
  const [first, collections, newProducts] = await Promise.all([searchProducts({ pageSize: 12 }), getCollections(), getNewProducts()]);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Shop', href: routes.customerProducts.list() }]} />
      <PageHeader title="All pieces" description="Search and filter every piece. Sample prices are placeholders." />
      <ShopView initial={first.facets && first.pagination ? { items: first.items, facets: first.facets, pagination: first.pagination } : null} collections={collections} newIds={newProducts.map((item) => item.id)} />
    </>
  );
}
