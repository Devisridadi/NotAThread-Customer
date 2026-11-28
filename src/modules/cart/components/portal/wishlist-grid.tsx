'use client';

import type { FileRef, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { routes } from '@nat/contracts/routes';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { buttonClass } from '@/shared/ui/button-link';
import { CoverFlowCarousel } from '@/shared/ui/coverflow-carousel';
import { EmptyState } from '@/shared/ui/empty-state';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { Notice } from '@/shared/ui/notice';

export interface WishlistEntry {
  productId: Uuid;
  name: string;
  fulfilmentType: FulfilmentType;
  image: FileRef | null;
  /** How the piece is sold, in words. */
  typeLabel: string;
  price: string;
  /** The product's own page. */
  href: string;
  /** The product card, drawn by the page from the catalogue module. */
  card: ReactNode;
}

const VIEWS = [
  { key: 'carousel', label: 'Carousel' },
  { key: 'grid', label: 'Grid' },
] as const;

/** Saved products. Changes stay on screen only until the API exists. */
export function WishlistGrid({ entries }: { entries: WishlistEntry[] }) {
  const [items, setItems] = useState(entries);
  const [message, setMessage] = useState<string | null>(null);
  const [view, setView] = useState<(typeof VIEWS)[number]['key']>('carousel');

  const add = (item: WishlistEntry) => setMessage(`Preview: “${item.name}” was not added. The cart is not connected yet.`);
  const remove = (item: WishlistEntry) => {
    setItems((list) => list.filter((entry) => entry.productId !== item.productId));
    setMessage(`“${item.name}” removed. (Preview: it returns when you reload.)`);
  };

  return (
    <div className="space-y-4">
      <Notice tone="success">{message}</Notice>
      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="size-6" />}
          title="Your wishlist is empty"
          description="Save pieces you like and find them here."
          action={
            <Link href={routes.products.list()} className={buttonClass()}>
              Browse products
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex justify-end">
            <FilterTabs label="View wishlist as" options={VIEWS} value={view} onChange={setView} />
          </div>
          {view === 'carousel' ? (
            <CoverFlowCarousel
              label="Your saved pieces"
              linkLabel="View product"
              autoplay
              items={items.map((item) => ({
                id: item.productId,
                title: item.name,
                tag: item.typeLabel,
                detail: item.price,
                src: item.image?.url,
                contain: item.image ? isCutout(item.image) : false,
                alt: item.image?.alt ?? item.name,
                href: item.href,
              }))}
              actions={(front) => {
                const item = items.find((entry) => entry.productId === front.id);
                if (!item) return null;
                return (
                  <>
                    {item.fulfilmentType === 'quotation_only' ? (
                      <Link href={routes.customOrders.new()} className={buttonClass('gold')}>
                        Request a quotation
                      </Link>
                    ) : (
                      <button type="button" onClick={() => add(item)} className={buttonClass('gold')}>
                        <ShoppingBag aria-hidden="true" className="size-4" />
                        Add to cart
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from wishlist`}
                      onClick={() => remove(item)}
                      className={buttonClass('outline-light')}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Remove
                    </button>
                  </>
                );
              }}
            />
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">
              {items.map((item) => (
                <li key={item.productId} className="flex flex-col gap-3">
                  <div className="flex-1">{item.card}</div>
                  <div className="flex gap-2">
                    {item.fulfilmentType === 'quotation_only' ? (
                      <Link href={routes.customOrders.new()} className={`${buttonClass()} flex-1`}>
                        Request a quotation
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => add(item)}
                        className={`${buttonClass()} flex-1`}
                      >
                        <ShoppingBag aria-hidden="true" className="size-4" />
                        Add to cart
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from wishlist`}
                      onClick={() => remove(item)}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-brand text-brand hover:bg-brand hover:text-brand-contrast"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
