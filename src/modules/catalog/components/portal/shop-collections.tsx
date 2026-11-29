import type { Collection, Product, Subcategory } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { pieceCount, ShopTile, TILE_GRID } from './shop-tile';

interface ShopCollectionsProps {
  collections: Collection[];
  subcategories: Subcategory[];
  products: Product[];
}

const sectionId = (slug: string) => `collection-${slug}`;

/** The shop: the main collections to explore, then one section for each with its subcollections. */
export function ShopCollections({ collections, subcategories, products }: ShopCollectionsProps) {
  const groups = collections.map((collection) => ({
    collection,
    subs: subcategories.filter((item) => item.collectionId === collection.id),
    pieces: products.filter((item) => item.collectionId === collection.id),
  }));

  return (
    <div className="space-y-10">
      <ul aria-label="Collections" className="grid grid-cols-2 gap-3 sm:gap-5 @3xl:grid-cols-3 @5xl:grid-cols-5">
        {groups.map(({ collection, pieces }, index) => (
          <li key={collection.id}>
            {/* A jump to the collection's section further down. */}
            <ShopTile
              href={`#${sectionId(collection.slug)}`}
              name={collection.name}
              image={collection.image}
              details={[pieceCount(pieces.length)]}
              index={index}
              eager
              action="Explore"
            />
          </li>
        ))}
      </ul>

      {groups.map(({ collection, subs, pieces }) => {
        const titleId = `${sectionId(collection.slug)}-title`;
        return (
          <section
            key={collection.id}
            id={sectionId(collection.slug)}
            aria-labelledby={titleId}
            className="scroll-mt-20 space-y-4 border-t border-border pt-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div>
                <h2 id={titleId} className="text-3xl font-semibold text-brand sm:text-4xl">
                  {collection.name}
                </h2>
                {collection.description && <p className="mt-1 max-w-xl text-text-muted">{collection.description}</p>}
              </div>
              <Link
                href={routes.customerCollections.detail(collection.slug)}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand underline underline-offset-4"
              >
                View collection<span className="sr-only">: {collection.name}</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            {subs.length > 0 ? (
              <ul aria-label={`Subcollections of ${collection.name}`} className={TILE_GRID}>
                {subs.map((item, index) => {
                  const inside = pieces.filter((product) => product.subcategoryId === item.id);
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
            ) : (
              <p className="text-sm text-text-muted">
                {pieces.length > 0 ? `${pieceCount(pieces.length)} in this collection.` : 'No pieces here yet.'}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
