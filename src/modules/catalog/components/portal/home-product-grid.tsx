'use client';

import type { Collection, Product, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ApiError, UNREACHABLE } from '@/shared/lib/api-client';
import { isCutout } from '@/shared/lib/photos';
import { saveToWishlist } from '@/shared/lib/shop-api';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { Notice } from '@/shared/ui/notice';
import { PlaceholderArt } from '@/shared/ui/placeholder-art';
import { priceLabel, TYPE_LABELS } from '../public/product-card';
import { shopRoutes, type Audience } from '../shop-routes';

type FilterKey = 'all' | FulfilmentType;

const TYPE_ORDER: FulfilmentType[] = ['ready_made', 'made_to_order', 'quotation_only'];

interface HomeProductGridProps {
  products: Product[];
  collections: Collection[];
  /** Products that get a "New" tag. */
  newIds: Uuid[];
  /** Show the product type filters. */
  filters?: boolean;
  /** How many pictures to load at once, for a grid that is on screen at first paint. */
  eagerCount?: number;
  audience?: Audience;
}

/** Product cards with type filters, and a heart that saves a piece to the wishlist. */
export function HomeProductGrid({
  products,
  collections,
  newIds,
  filters = false,
  eagerCount = 0,
  audience = 'customer',
}: HomeProductGridProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [message, setMessage] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const save = async (product: Product) => {
    setMessage(null);
    setProblem(null);
    try {
      await saveToWishlist(product.id);
      setMessage(`“${product.name}” saved to your wishlist.`);
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : UNREACHABLE);
    }
  };

  // Only the types that some product has.
  const options = [
    { key: 'all' as FilterKey, label: 'All' },
    ...TYPE_ORDER.filter((type) => products.some((item) => item.fulfilmentType === type)).map((type) => ({
      key: type as FilterKey,
      label: TYPE_LABELS[type],
    })),
  ];
  const shown = filter === 'all' ? products : products.filter((item) => item.fulfilmentType === filter);

  return (
    <div className="space-y-4">
      {filters && options.length > 2 && <FilterTabs label="Show products" options={options} value={filter} onChange={setFilter} />}
      <Notice tone="success">{message}</Notice>
      <Notice tone="warning">{problem}</Notice>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 @3xl:grid-cols-3 @4xl:grid-cols-4">
        {shown.map((product, index) => (
          <li key={product.id}>
              <HomeProductCard
                product={product}
                collection={collections.find((item) => item.id === product.collectionId)?.name ?? ''}
                isNew={newIds.includes(product.id)}
                tone={index}
                eager={index < eagerCount}
                audience={audience}
                onSave={() => void save(product)}
              />
          </li>
        ))}
      </ul>
    </div>
  );
}

interface HomeProductCardProps {
  product: Product;
  collection: string;
  isNew: boolean;
  tone: number;
  eager: boolean;
  audience: Audience;
  onSave: () => void;
}

const HEART = 'group absolute right-1 top-1 z-10 inline-flex size-11 items-center justify-center rounded-full sm:right-2 sm:top-2';

function HeartIcon() {
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-brand transition group-hover:border-brand">
      <Heart className="size-4" aria-hidden />
    </span>
  );
}

/** A white card with the piece shown whole on cream, without a coloured box behind it. */
function HomeProductCard({ product, collection, isNew, tone, eager, audience, onSave }: HomeProductCardProps) {
  const image = product.images[0] ?? null;

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-brand sm:rounded-3xl">
      <div className="relative aspect-square overflow-hidden sm:aspect-[5/4]">
        {image ? (
          <span className={`absolute ${isCutout(image) ? 'inset-[8%]' : 'inset-[8%] overflow-hidden rounded-xl'}`}>
            <Image
              src={image.url}
              alt=""
              fill
              loading={eager ? 'eager' : undefined}
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
              className={isCutout(image) ? 'object-contain' : 'object-cover'}
            />
          </span>
        ) : (
          <PlaceholderArt tone={tone} className="absolute inset-0" />
        )}
        {isNew && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-brand-contrast sm:left-3.5 sm:top-3.5">
            New
          </span>
        )}
      </div>
      {audience === 'customer' && (
        <button type="button" onClick={onSave} aria-label={`Save ${product.name} to wishlist`} className={HEART}>
          <HeartIcon />
        </button>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
        <span className="text-xs text-text-muted">{collection}</span>
        <Link
          href={shopRoutes(audience).detail(product.slug)}
          className="text-sm font-semibold text-text after:absolute after:inset-0 after:content-[''] sm:text-base"
        >
          {product.name}
        </Link>
        <span className="mt-auto pt-1 text-sm font-semibold text-brand sm:text-base">{priceLabel(product)}</span>
      </div>
    </div>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 5 ---
// import { routes } from '@nat/contracts/routes';

// --- was at line 16 ---
// import { SignInPrompt } from '@/shared/ui/sign-in-prompt';

// --- was at line 141 ---
//       {audience === 'guest' ? (
//         <SignInPrompt
//           className={HEART}
//           label={`Save ${product.name} to wishlist`}
//           title="Sign in to save pieces"
//           description="Your wishlist is kept in your account."
//           next={routes.account.wishlist()}
//         >
//           <HeartIcon />
//         </SignInPrompt>
//       ) : (
