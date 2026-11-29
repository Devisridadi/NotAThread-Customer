import { routes } from '@nat/contracts/routes';
import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import {
  CollectionBrowser,
  getCollections,
  getNewProducts,
  getProducts,
  getSubcategories,
  ShopCollections,
} from '@/modules/catalog';
import { ButtonLink } from '@/shared/ui/button-link';
import { PageHeader } from '@/shared/ui/page-header';
import { firstParam, type SearchParams } from '../../_lib/cart-lines';

export const metadata: Metadata = { title: 'Shop' };

/** `?collection=` opens a collection below the cards, and `&sub=` narrows it to one subcollection. */
export default async function CustomerShopPage({ searchParams }: { searchParams: SearchParams }) {
  const [query, collections, subcategories, products, newProducts] = await Promise.all([
    searchParams,
    getCollections(),
    getSubcategories(),
    getProducts(),
    getNewProducts(),
  ]);
  const collection = collections.find((item) => item.slug === firstParam(query.collection)) ?? null;
  const inCollection = subcategories.filter((item) => item.collectionId === collection?.id);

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
      <div className="space-y-8">
        <ShopCollections collections={collections} products={products} selectedId={collection?.id ?? null} />
        {collection && (
          <CollectionBrowser
            // A fresh list for each collection.
            key={collection.id}
            collection={collection}
            subcategories={inCollection}
            selected={inCollection.find((item) => item.slug === firstParam(query.sub)) ?? null}
            products={products.filter((item) => item.collectionId === collection.id)}
            newIds={newProducts.map((item) => item.id)}
          />
        )}
      </div>
    </>
  );
}
