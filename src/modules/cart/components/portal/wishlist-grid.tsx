'use client';

import type { Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { routes } from '@nat/contracts/routes';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Notice } from '@/shared/ui/notice';

export interface WishlistEntry {
  productId: Uuid;
  name: string;
  fulfilmentType: FulfilmentType;
  /** The product card, drawn by the page from the catalogue module. */
  card: ReactNode;
}

/** Saved products. Changes stay on screen only until the API exists. */
export function WishlistGrid({ entries }: { entries: WishlistEntry[] }) {
  const [items, setItems] = useState(entries);
  const [message, setMessage] = useState<string | null>(null);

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
                    onClick={() => setMessage(`Preview: “${item.name}” was not added. The cart is not connected yet.`)}
                    className={`${buttonClass()} flex-1`}
                  >
                    <ShoppingBag aria-hidden="true" className="size-4" />
                    Add to cart
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Remove ${item.name} from wishlist`}
                  onClick={() => {
                    setItems((list) => list.filter((entry) => entry.productId !== item.productId));
                    setMessage(`“${item.name}” removed. (Preview: it returns when you reload.)`);
                  }}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-brand text-brand hover:bg-brand hover:text-brand-contrast"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
