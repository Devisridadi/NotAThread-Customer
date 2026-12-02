'use client';

import type { CartView as Cart, CartLine } from '@nat/contracts/cart';
import { routes } from '@nat/contracts/routes';
import { ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ApiError } from '@/shared/lib/api-client';
import { formatInr } from '@/shared/lib/format';
import { usePublishHeaderCount } from '@/shared/lib/header-counts';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Media } from '@/shared/ui/media';
import { Notice } from '@/shared/ui/notice';
import { QuantityStepper } from '@/shared/ui/quantity-stepper';
import { SummaryList } from '@/shared/ui/summary-list';
import { removeLine, setLineQuantity } from '@/shared/lib/shop-api';

/**
 * The cart. Every change is saved on the server, which answers with the cart as it now stands. The
 * amounts here are for display: the server calculates every amount that is charged.
 */
export function CartView({ cart: initial }: { cart: Cart }) {
  const [cart, setCart] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (work: () => Promise<Cart>, done?: string) => {
    setBusy(true);
    setError(null);
    try {
      setCart(await work());
      setMessage(done ?? null);
    } catch (failure) {
      setMessage(null);
      setError(failure instanceof ApiError ? failure.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const items = cart.lines;
  usePublishHeaderCount('cart', cart.itemCount);

  return (
    <div className="space-y-4">
      <Notice tone="success">{message}</Notice>
      <Notice tone="warning">{error}</Notice>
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
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-3" aria-busy={busy}>
            {items.map((line, index) => (
              <CartRow
                key={line.id}
                line={line}
                eager={index === 0}
                busy={busy}
                onQuantity={(quantity) => run(() => setLineQuantity(line.id, quantity))}
                onRemove={() => run(() => removeLine(line.id), `“${line.name}” removed.`)}
              />
            ))}
          </ul>
          <section aria-labelledby="cart-summary-title" className="rounded-3xl border border-border bg-surface p-5 @3xl:sticky @3xl:top-24">
            <h2 id="cart-summary-title" className="mb-4 text-2xl font-semibold text-brand">
              Summary
            </h2>
            <SummaryList
              rows={[
                { label: 'Items', value: String(cart.itemCount) },
                { label: 'Delivery', value: 'Shown at checkout' },
                { label: 'Subtotal', value: formatInr(cart.subtotalPaise), total: true },
              ]}
            />
            {cart.hasIssues ? (
              <>
                <button type="button" disabled className={`${buttonClass()} mt-5 w-full opacity-50`}>
                  Go to checkout
                </button>
                <p className="mt-2 text-sm text-text-muted">Fix the items marked above to check out.</p>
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
    </div>
  );
}

function CartRow({
  line,
  eager,
  busy,
  onQuantity,
  onRemove,
}: {
  line: CartLine;
  eager: boolean;
  busy: boolean;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}) {
  const unavailable = line.issue === 'unavailable' || line.issue === 'out_of_stock';
  const answers = line.customisation ? Object.values(line.customisation).join(', ') : null;
  return (
    <li className="flex gap-4 rounded-3xl border border-border bg-surface p-4">
      <Media image={line.image} sizes="7rem" className="size-20 shrink-0 rounded-2xl sm:size-28" decorative eager={eager} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-xl font-semibold text-brand">
          <Link href={routes.customerProducts.detail(line.slug)} className="inline-flex min-h-11 items-center hover:underline">
            {line.name}
          </Link>
        </h2>
        <p className="text-sm text-text-muted">
          {line.variantLabel && `${line.variantLabel} · `}
          {formatInr(line.unitPricePaise)} each
          {line.fulfilmentType === 'made_to_order' && ' · Made to order'}
        </p>
        {answers && <p className="text-sm text-text-muted">{answers}</p>}
        {line.issue === 'not_enough_stock' && <p className="text-sm font-semibold text-warning">{line.message} Lower the quantity to continue.</p>}
        {unavailable ? (
          <p className="mt-2 text-sm font-semibold text-danger">{line.message} Remove it to continue.</p>
        ) : (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <QuantityStepper name={line.name} quantity={line.quantity} onChange={onQuantity} />
            <p className="font-semibold">{formatInr(line.lineTotalPaise)}</p>
          </div>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={onRemove}
          className="-ml-3 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-danger hover:bg-surface-muted disabled:opacity-50"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Remove<span className="sr-only"> {line.name}</span>
        </button>
      </div>
    </li>
  );
}
