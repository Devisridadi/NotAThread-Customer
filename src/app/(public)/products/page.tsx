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
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Handmade tufted pieces: wedding keepsakes, custom frames, pet portraits, mini crafts and rugs.',
  alternates: { canonical: routes.products.list() },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** `?collection=` opens a collection below the cards, and `&sub=` narrows it to one subcollection. */
export default async function ShopPage({ searchParams }: Props) {
  const [query, collections, subcategories, products, newProducts] = await Promise.all([
    searchParams,
    getCollections(),
    getSubcategories(),
    getProducts(),
    getNewProducts(),
  ]);
  const collection = collections.find((item) => item.slug === first(query.collection)) ?? null;
  const inCollection = subcategories.filter((item) => item.collectionId === collection?.id);

  return (
    <Container className="@container py-8 sm:py-12">
      <PageHeader
        title="Shop"
        description="Explore a collection. Sample pieces and prices are placeholders."
        action={
          <ButtonLink href={routes.products.all()} variant="outline">
            <Search aria-hidden="true" className="size-4" />
            Search all pieces
          </ButtonLink>
        }
      />
      <div className="space-y-8">
        <ShopCollections
          collections={collections}
          products={products}
          selectedId={collection?.id ?? null}
          audience="guest"
        />
        {collection && (
          <CollectionBrowser
            // A fresh list for each collection.
            key={collection.id}
            collection={collection}
            subcategories={inCollection}
            selected={inCollection.find((item) => item.slug === first(query.sub)) ?? null}
            products={products.filter((item) => item.collectionId === collection.id)}
            newIds={newProducts.map((item) => item.id)}
            audience="guest"
          />
        )}
      </div>
    </Container>
  );
}
