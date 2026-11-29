'use client';

import type { FileRef, OrderItem, Paise } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatInr } from '@/shared/lib/format';
import { usePublishHeaderCount } from '@/shared/lib/header-counts';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Media } from '@/shared/ui/media';
import { Notice } from '@/shared/ui/notice';
import { QuantityStepper } from '@/shared/ui/quantity-stepper';
import { SummaryList } from '@/shared/ui/summary-list';

export interface CartLine {
  item: OrderItem;
  slug: string;
  image: FileRef | null;
  madeToOrder: boolean;
  /** False when the item is out of stock. */
  available: boolean;
  /** Set when the price differs from the one the customer saw before. */
  previousUnitPricePaise: Paise | null;
}

/**
 * The cart. Changes stay on screen only until the API exists. The subtotal here is for display:
 * the server calculates every amount that is charged.
 */
export function CartView({ lines }: { lines: CartLine[] }) {
  const [items, setItems] = useState(lines);
  const [message, setMessage] = useState<string | null>(null);

  const setQuantity = (id: string, quantity: number) => {
    setItems((list) =>
      list.map((line) =>
        line.item.id === id
          ? { ...line, item: { ...line.item, quantity, lineTotalPaise: line.item.unitPricePaise * quantity } }
          : line,
      ),
    );
  };

  const remove = (line: CartLine) => {
    setItems((list) => list.filter((other) => other.item.id !== line.item.id));
    setMessage(`“${line.item.nameSnapshot}” removed. (Preview: it returns when you reload.)`);
  };

  const available = items.filter((line) => line.available);
  const blocked = available.length < items.length;
  const subtotal = available.reduce((sum, line) => sum + line.item.lineTotalPaise, 0);
  const count = available.reduce((sum, line) => sum + line.item.quantity, 0);
  usePublishHeaderCount('cart', items.reduce((sum, line) => sum + line.item.quantity, 0));

  return (
    <div className="space-y-4">
      <Notice tone="success">{message}</Notice>
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-6" />}
          title="Your cart is empty"
          description="Add a piece you like and it will wait for you here."
          action={
            <Link href={routes.customerProducts.list()} className={buttonClass()}>
              Browse products
            </Link>
          }
        />
      ) : (
        <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem] @7xl:grid-cols-[minmax(0,1fr)_24rem]">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-3">
            {items.map((line, index) => (
              <li key={line.item.id} className="flex gap-4 rounded-3xl border border-border bg-surface p-4">
                <Media
                  image={line.image}
                  sizes="7rem"
                  className="size-20 shrink-0 rounded-2xl sm:size-28"
                  decorative
                  eager={index === 0}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h2 className="text-xl font-semibold text-brand">
                    <Link href={routes.customerProducts.detail(line.slug)} className="inline-flex min-h-11 items-center hover:underline">
                      {line.item.nameSnapshot}
                    </Link>
                  </h2>
                  <p className="text-sm text-text-muted">
                    {formatInr(line.item.unitPricePaise)} each
                    {line.madeToOrder && ' · Made to order'}
                  </p>
                  {line.previousUnitPricePaise !== null && line.available && (
                    <p className="text-sm font-semibold text-warning">
                      Price changed: was {formatInr(line.previousUnitPricePaise)} each.
                    </p>
                  )}
                  {line.available ? (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <QuantityStepper
                        name={line.item.nameSnapshot}
                        quantity={line.item.quantity}
                        onChange={(quantity) => setQuantity(line.item.id, quantity)}
                      />
                      <p className="font-semibold">{formatInr(line.item.lineTotalPaise)}</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm font-semibold text-danger">Out of stock. Remove it to continue.</p>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(line)}
                    className="-ml-3 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-danger hover:bg-surface-muted"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Remove<span className="sr-only"> {line.item.nameSnapshot}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <section aria-labelledby="cart-summary-title" className="rounded-3xl border border-border bg-surface p-5 @3xl:sticky @3xl:top-24">
            <h2 id="cart-summary-title" className="mb-4 text-2xl font-semibold text-brand">
              Summary
            </h2>
            <SummaryList
              rows={[
                { label: 'Items', value: String(count) },
                { label: 'Delivery', value: 'Shown at checkout' },
                { label: 'Subtotal', value: formatInr(subtotal), total: true },
              ]}
            />
            {blocked ? (
              <>
                <button type="button" disabled className={`${buttonClass()} mt-5 w-full opacity-50`}>
                  Go to checkout
                </button>
                <p className="mt-2 text-sm text-text-muted">Remove the out-of-stock item to check out.</p>
              </>
            ) : (
              <Link href={routes.checkout()} className={`${buttonClass()} mt-5 w-full`}>
                Go to checkout
              </Link>
            )}
            <Link href={routes.customerProducts.list()} className={`${buttonClass('outline')} mt-3 w-full`}>
              Continue shopping
            </Link>
          </section>
        </div>
      )}
      <Notice>Preview: sample prices. Changes are not saved yet, so checkout shows the original sample cart.</Notice>
    </div>
  );
}
