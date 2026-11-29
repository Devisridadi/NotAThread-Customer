import type { Metadata } from 'next';
import { getCollections, getNewProducts, getProducts, ShopView } from '@/modules/catalog';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Shop' };

export default async function CustomerShopPage() {
  const [products, collections, newProducts] = await Promise.all([getProducts(), getCollections(), getNewProducts()]);

  return (
    <>
      <PageHeader title="Shop" description="Sample products. Prices are placeholders." />
      <ShopView products={products} collections={collections} newIds={newProducts.map((item) => item.id)} />
    </>
  );
}
