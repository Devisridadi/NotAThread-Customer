import { routes } from '@nat/contracts/routes';
import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getCollections, getProducts, getSubcategories, ShopCollections } from '@/modules/catalog';
import { ButtonLink } from '@/shared/ui/button-link';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Shop' };

export default async function CustomerShopPage() {
  const [collections, subcategories, products] = await Promise.all([
    getCollections(),
    getSubcategories(),
    getProducts(),
  ]);

  return (
    <>
      <PageHeader
        title="Shop"
        description="Explore a collection. Sample pieces and prices are placeholders."
        action={
          <ButtonLink href={routes.customerProducts.all()} variant="outline">
            <Search aria-hidden="true" className="size-4" />
            Search all pieces
          </ButtonLink>
        }
      />
      <ShopCollections collections={collections} subcategories={subcategories} products={products} />
    </>
  );
}
