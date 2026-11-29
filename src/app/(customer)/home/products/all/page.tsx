import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getCollections, getNewProducts, getProducts, ShopView } from '@/modules/catalog';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'All pieces' };

export default async function CustomerAllPiecesPage() {
  const [products, collections, newProducts] = await Promise.all([getProducts(), getCollections(), getNewProducts()]);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Shop', href: routes.customerProducts.list() }]} />
      <PageHeader title="All pieces" description="Search and filter every piece. Sample prices are placeholders." />
      <ShopView products={products} collections={collections} newIds={newProducts.map((item) => item.id)} />
    </>
  );
}
