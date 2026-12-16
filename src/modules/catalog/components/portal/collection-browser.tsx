'use client';

import type { Collection, Product, Subcategory, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { isCutout } from '@/shared/lib/photos';
import { ButtonLink, buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { shopRoutes, type Audience } from '../shop-routes';
import { HomeProductGrid } from './home-product-grid';
import { PRICE_OPTIONS, Select, SORT_OPTIONS, sortProducts, inPriceRange, type Sort } from './shop-sorting';
import { pieceCount } from './shop-tile';
import { useRemembered } from './use-remembered';

interface Choices {
  price: string;
  sort: Sort;
}

const NO_CHOICES: Choices = { price: '', sort: 'featured' };

interface CollectionBrowserProps {
  collection: Collection;
  /** The subcollections of this collection. */
  subcategories: Subcategory[];
  /** The chosen subcollection, or null for the whole collection. */
  selected: Subcategory | null;
  /** The published pieces of this collection. */
  products: Product[];
  newIds: Uuid[];
  audience?: Audience;
}

/** One collection, opened below the shop's cards: its subcollections, price, sort order and pieces. */
export function CollectionBrowser({
  collection,
  subcategories,
  selected,
  products,
  newIds,
  audience = 'customer',
}: CollectionBrowserProps) {
  const links = shopRoutes(audience).collections;
  // Kept for each collection, so that coming back from a piece shows the same list.
  const [choices, setChoices] = useRemembered<Choices>(`nat-shop-browse-${collection.slug}`, NO_CHOICES);

  const inside = selected ? products.filter((item) => item.subcategoryId === selected.id) : products;
  const shown = sortProducts(
    inside.filter((item) => inPriceRange(item, choices.price)),
    choices.sort,
    newIds,
  );

  const options = [
    {
      key: 'all',
      name: 'All',
      href: links.detail(collection.slug),
      current: selected === null,
      pieces: products,
    },
    ...subcategories.map((item) => ({
      key: item.id,
      name: item.name,
      href: links.subcategory(collection.slug, item.slug),
      current: selected?.id === item.id,
      pieces: products.filter((product) => product.subcategoryId === item.id),
    })),
  ];

  return (
    <section id="collection" aria-labelledby="collection-title" className="scroll-mt-20 space-y-5 border-t border-border pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="collection-title" className="text-3xl font-semibold text-brand sm:text-4xl">
            {collection.name}
          </h2>
          {collection.description && <p className="mt-1 max-w-xl text-text-muted">{collection.description}</p>}
        </div>
        <ButtonLink href={routes.customOrders.new()}>
          <Brush aria-hidden="true" className="size-4" />
          Request a custom piece
        </ButtonLink>
      </div>

      {subcategories.length > 0 && (
        <nav aria-label={`Subcollections of ${collection.name}`}>
          <ul className="flex flex-wrap gap-2 sm:gap-3">
            {options.map((option) => {
              const image = option.pieces[0]?.images[0] ?? null;
              return (
                <li key={option.key}>
                  <Link
                    href={option.href}
                    // The list below changes in place.
                    scroll={false}
                    aria-current={option.current ? 'true' : undefined}
                    className={`flex min-h-14 items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-5 ${
                      option.current ? 'border-brand bg-brand text-brand-contrast' : 'border-border bg-surface hover:border-brand'
                    }`}
                  >
                    <span className="relative block size-11 shrink-0 overflow-hidden rounded-full bg-surface-muted">
                      {image && (
                        <Image
                          src={image.url}
                          alt=""
                          fill
                          sizes="3rem"
                          loading="eager"
                          className={isCutout(image) ? 'object-contain p-1' : 'object-cover'}
                        />
                      )}
                    </span>
                    <span className="text-sm leading-tight">
                      <span className="block font-semibold">{option.name}</span>
                      <span className={option.current ? 'opacity-80' : 'text-text-muted'}>
                        {pieceCount(option.pieces.length)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid w-full grid-cols-2 gap-3 sm:w-[28rem]">
          <Select
            label="Price"
            value={choices.price}
            onChange={(price) => setChoices({ ...choices, price })}
            options={PRICE_OPTIONS}
          />
          <Select
            label="Sort by"
            value={choices.sort}
            onChange={(sort) => setChoices({ ...choices, sort: sort as Sort })}
            options={SORT_OPTIONS}
          />
        </div>
        <p role="status" className="py-3 text-sm text-text-muted">
          {pieceCount(shown.length)}
        </p>
      </div>

      {shown.length > 0 ? (
        <HomeProductGrid products={shown} collections={[collection]} newIds={newIds} audience={audience} />
      ) : choices.price ? (
        <EmptyState
          icon={<Brush className="size-6" />}
          title="Nothing in this price range"
          description="Pieces priced by quotation are shown only when the price is Any."
          action={
            <button type="button" onClick={() => setChoices({ ...choices, price: '' })} className={buttonClass()}>
              Show any price
            </button>
          }
        />
      ) : (
        <EmptyState
          icon={<Brush className="size-6" />}
          title="No pieces here yet"
          description="Tell us what you have in mind and we will send you a quotation."
        />
      )}
    </section>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 11 ---
// import { SignInPrompt } from '@/shared/ui/sign-in-prompt';

// --- was at line 83 ---
//         {audience === 'guest' ? (
//           <SignInPrompt
//             className={buttonClass()}
//             title="Sign in to request a piece"
//             description="We send your quotation to your account, where you accept or reject it."
//             next={routes.customOrders.new()}
//           >
//             <Brush aria-hidden="true" className="size-4" />
//             Request a custom piece
//           </SignInPrompt>
//         ) : (
//           <ButtonLink href={routes.customOrders.new()}>
//             <Brush aria-hidden="true" className="size-4" />
//             Request a custom piece
//           </ButtonLink>
//         )}
