import type { Collection, Product, Subcategory } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { pieceCount, ShopTile, TILE_GRID } from './shop-tile';

interface ShopCollectionsProps {
  collections: Collection[];
  subcategories: Subcategory[];
  products: Product[];
}

/** The first step of the shop: choose a collection. */
export function ShopCollections({ collections, subcategories, products }: ShopCollectionsProps) {
  return (
    <ul aria-label="Collections" className={TILE_GRID}>
      {collections.map((collection, index) => {
        const names = subcategories.filter((item) => item.collectionId === collection.id).map((item) => item.name);
        const count = products.filter((item) => item.collectionId === collection.id).length;
        return (
          <li key={collection.id}>
            <ShopTile
              href={routes.customerCollections.detail(collection.slug)}
              name={collection.name}
              image={collection.image}
              details={[...(names.length > 0 ? [names.join(' · ')] : []), pieceCount(count)]}
              index={index}
            />
          </li>
        );
      })}
    </ul>
  );
}
