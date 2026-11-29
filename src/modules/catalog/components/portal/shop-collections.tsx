import type { Collection, Product, Uuid } from '@nat/contracts/entities';
import { shopRoutes, type Audience } from '../shop-routes';
import { pieceCount, ShopTile } from './shop-tile';

interface ShopCollectionsProps {
  collections: Collection[];
  products: Product[];
  /** The collection that is open below, if any. */
  selectedId: Uuid | null;
  audience?: Audience;
}

/** The main collections of the shop. Choosing one opens it below. */
export function ShopCollections({ collections, products, selectedId, audience = 'customer' }: ShopCollectionsProps) {
  return (
    <ul aria-label="Collections" className="grid grid-cols-2 gap-3 sm:gap-5 @3xl:grid-cols-3 @5xl:grid-cols-5">
      {collections.map((collection) => (
        <li key={collection.id}>
          <ShopTile
            href={shopRoutes(audience).collections.detail(collection.slug)}
            name={collection.name}
            image={collection.image}
            details={[pieceCount(products.filter((item) => item.collectionId === collection.id).length)]}
            action="Explore"
            selected={collection.id === selectedId}
          />
        </li>
      ))}
    </ul>
  );
}
