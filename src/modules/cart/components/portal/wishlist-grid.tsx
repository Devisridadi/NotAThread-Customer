'use client';

import type { FileRef, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { routes } from '@nat/contracts/routes';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { ApiError } from '@/shared/lib/api-client';
import { addToCart, removeFromWishlist } from '@/shared/lib/shop-api';
import { Notice } from '@/shared/ui/notice';

export interface WishlistEntry {
  productId: Uuid;
  /** The choice that goes into the cart; null when nothing can be bought now. */
  variantId: Uuid | null;
  /** True when the piece asks questions that must be answered first, so it is added from its own page. */
  needsOptions: boolean;
  name: string;
  fulfilmentType: FulfilmentType;
  image: FileRef | null;
  /** How the piece is sold, in words. */
  typeLabel: string;
  price: string;
  /** The product's own page. */
  href: string;
}

/** Saved products as simple cards. */
export function WishlistGrid({ entries }: { entries: WishlistEntry[] }) {
  const [items, setItems] = useState(entries);
  const [message, setMessage] = useState<string | null>(null);

  const fail = (error: unknown) => setMessage(error instanceof ApiError ? error.message : 'Something went wrong. Please try again.');
  const add = async (item: WishlistEntry) => {
    if (!item.variantId) return setMessage(`“${item.name}” is not available right now.`);
    try {
      await addToCart({ variantId: item.variantId, quantity: 1, customisation: null });
      setMessage(`“${item.name}” added to your cart.`);
    } catch (error) {
      fail(error);
    }
  };
  const remove = async (item: WishlistEntry) => {
    try {
      await removeFromWishlist(item.productId);
      setItems((list) => list.filter((entry) => entry.productId !== item.productId));
      setMessage(`“${item.name}” removed.`);
    } catch (error) {
      fail(error);
    }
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
            <Link href={routes.customerProducts.list()} className={buttonClass()}>
              Browse products
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
          {items.map((item, index) => (
            <li key={item.productId} className="grid">
              <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface">
                <Link href={item.href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] border-b border-border">
                  {item.image ? (
                    <span
                      className={`absolute ${isCutout(item.image) ? 'inset-[10%]' : 'inset-3 overflow-hidden rounded-2xl'}`}
                    >
                      <Image
                        src={item.image.url}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw"
                        loading={index < 3 ? 'eager' : undefined}
                        className={isCutout(item.image) ? 'object-contain' : 'object-cover'}
                      />
                    </span>
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-text-muted">
                      <Heart className="size-10" />
                    </span>
                  )}
                </Link>
                <div className="flex flex-1 flex-col items-start gap-1.5 p-5">
                  <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-text-muted">
                    {item.typeLabel}
                  </span>
                  <Link href={item.href} className="inline-flex min-h-11 items-center font-semibold hover:text-brand hover:underline">
                    {item.name}
                  </Link>
                  <span className="text-lg font-semibold text-brand">{item.price}</span>
                  <div className="mt-auto flex w-full gap-2 pt-3">
                    {item.fulfilmentType === 'quotation_only' || item.needsOptions ? (
                      <Link
                        href={item.fulfilmentType === 'quotation_only' ? routes.customOrders.new() : item.href}
                        className={`${buttonClass()} flex-1`}
                      >
                        {item.fulfilmentType === 'quotation_only' ? 'Request a quotation' : 'Choose options'}
                      </Link>
                    ) : (
                      <button type="button" onClick={() => add(item)} className={`${buttonClass()} flex-1`}>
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
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
