import type { Collection, Product, Subcategory } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush } from 'lucide-react';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { ButtonLink } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { HomeProductGrid } from './home-product-grid';
import { pieceCount, ShopTile, TILE_GRID } from './shop-tile';

interface CollectionShelfProps {
  collection: Collection;
  /** The subcollections of this collection. */
  subcategories: Subcategory[];
  /** The published pieces of this collection. */
  products: Product[];
}

/** The second step of the shop: choose a subcollection inside one collection. */
export function CollectionShelf({ collection, subcategories, products }: CollectionShelfProps) {
  // Pieces that are in no listed subcollection are shown here, so that none is hidden.
  const loose = products.filter((product) => !subcategories.some((item) => item.id === product.subcategoryId));
  const request = (
    <ButtonLink href={routes.customOrders.new()}>
      <Brush aria-hidden="true" className="size-4" />
      Request a custom piece
    </ButtonLink>
  );

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Shop', href: routes.customerProducts.list() }]} />
      <PageHeader title={collection.name} description={collection.description ?? undefined} action={request} />

      <div className="space-y-8">
        {subcategories.length > 0 && (
          <ul aria-label={`Subcollections of ${collection.name}`} className={TILE_GRID}>
            {subcategories.map((item, index) => {
              const inside = products.filter((product) => product.subcategoryId === item.id);
              return (
                <li key={item.id}>
                  <ShopTile
                    href={routes.customerCollections.subcategory(collection.slug, item.slug)}
                    name={item.name}
                    image={inside[0]?.images[0] ?? null}
                    details={[pieceCount(inside.length)]}
                    index={index}
                  />
                </li>
              );
            })}
          </ul>
        )}

        {loose.length > 0 && <HomeProductGrid products={loose} collections={[collection]} newIds={[]} eagerCount={4} />}

        {subcategories.length === 0 && loose.length === 0 && (
          <EmptyState
            icon={<Brush className="size-6" />}
            title="No pieces here yet"
            description="Tell us what you have in mind and we will send you a quotation."
          />
        )}
      </div>
    </div>
  );
}
