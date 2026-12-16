'use client';

import type { FileRef, Paise } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatInr } from '@/shared/lib/format';
import { guestLineKey, removeFromGuestCart, setGuestQuantity, useGuestCart } from '@/shared/lib/guest-cart';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Media } from '@/shared/ui/media';
import { Notice } from '@/shared/ui/notice';
import { QuantityStepper } from '@/shared/ui/quantity-stepper';
import { SummaryList } from '@/shared/ui/summary-list';
import { WhatsAppIcon } from '@/shared/ui/whatsapp-icon';

/** What the cart needs to know about a product, passed in by the page. */
export interface GuestCatalogueItem {
  productId: string;
  slug: string;
  name: string;
  image: FileRef | null;
  madeToOrder: boolean;
  /** Labels of the product's questions, by key. */
  questions: Record<string, string>;
  variants: { id: string; name: string; pricePaise: Paise; inStock: boolean }[];
}

/** The visitor's cart, ordered on WhatsApp. The shop confirms the final total there. */
export function GuestCartView({ catalogue, whatsapp }: { catalogue: GuestCatalogueItem[]; whatsapp: string | null }) {
  const entries = useGuestCart();
  const [message, setMessage] = useState<string | null>(null);

  if (entries === null) return <p className="py-16 text-center text-text-muted">Loading your cart…</p>;

  const lines = entries.map((entry) => {
    const product = catalogue.find((item) => item.productId === entry.productId) ?? null;
    const variant = product?.variants.find((item) => item.id === entry.variantId) ?? null;
    return { entry, key: guestLineKey(entry), product, variant, available: Boolean(variant?.inStock) };
  });
  const available = lines.filter((line) => line.available);
  const subtotal = available.reduce((sum, line) => sum + (line.variant?.pricePaise ?? 0) * line.entry.quantity, 0);
  const count = available.reduce((sum, line) => sum + line.entry.quantity, 0);

  /** The whole cart as one message, built when the button is pressed. */
  const orderOnWhatsApp = () => {
    const items = available.map(({ entry, product, variant }, index) =>
      [
        `${index + 1}. ${entry.quantity} × ${product!.name}${variant!.name ? ` (${variant!.name})` : ''}, ${formatInr(variant!.pricePaise * entry.quantity)}`,
        ...Object.entries(entry.customisation ?? {}).map(([field, value]) => `   ${product!.questions[field] ?? field}: ${value}`),
        `   ${window.location.origin}${routes.products.detail(product!.slug)}`,
      ].join('\n'),
    );
    const message = ['Hi Not a Thread, I would like to order:', ...items, `Subtotal: ${formatInr(subtotal)}`].join('\n');
    window.open(whatsappLink(whatsapp, message), '_blank', 'noopener');
  };

  /** A chat about the pieces in the cart, without placing an order. */
  const chatOnWhatsApp = () => {
    const names = lines.flatMap((line) => (line.product ? [`- ${line.product.name}`] : []));
    const message = ['Hi Not a Thread, I have a question about these pieces:', ...names].join('\n');
    window.open(whatsappLink(whatsapp, message), '_blank', 'noopener');
  };

  return (
    <div className="space-y-4">
      <Notice tone="success">{message}</Notice>
      {lines.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-6" />}
          title="Your cart is empty"
          description="Add a piece you like and it will wait for you on this device."
          action={
            <Link href={routes.products.list()} className={buttonClass()}>
              Browse the shop
            </Link>
          }
        />
      ) : (
        <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem]">
          <ul className="grid gap-3">
            {lines.map(({ entry, key, product, variant, available: usable }, index) => {
              const name = product?.name ?? 'A piece that is no longer sold';
              return (
                <li key={key} className="flex gap-4 rounded-3xl border border-border bg-surface p-4">
                  <Media image={product?.image ?? null} sizes="7rem" className="size-20 shrink-0 rounded-2xl sm:size-28" decorative eager={index === 0} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <h2 className="text-xl font-semibold text-brand">
                      {product ? (
                        <Link href={routes.products.detail(product.slug)} className="inline-flex min-h-11 items-center hover:underline">
                          {name}
                        </Link>
                      ) : (
                        name
                      )}
                    </h2>
                    {variant && (
                      <p className="text-sm text-text-muted">
                        {[variant.name, `${formatInr(variant.pricePaise)} each`, product?.madeToOrder && 'Made to order']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    {Object.entries(entry.customisation ?? {}).map(([field, value]) => (
                      <p key={field} className="break-words text-sm text-text-muted">
                        {product?.questions[field] ?? field}: {value}
                      </p>
                    ))}
                    {usable && variant ? (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <QuantityStepper name={name} quantity={entry.quantity} onChange={(quantity) => setGuestQuantity(key, quantity)} />
                        <p className="font-semibold">{formatInr(variant.pricePaise * entry.quantity)}</p>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm font-semibold text-danger">Not available. Remove it to continue.</p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        removeFromGuestCart(key);
                        setMessage(`“${name}” removed.`);
                      }}
                      className="-ml-3 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-danger hover:bg-surface-muted"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Remove<span className="sr-only"> {name}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <section aria-labelledby="cart-summary-title" className="rounded-3xl border border-border bg-surface p-5 @3xl:sticky @3xl:top-24">
            <h2 id="cart-summary-title" className="mb-4 text-2xl font-semibold text-brand">
              Summary
            </h2>
            <SummaryList
              rows={[
                { label: 'Items', value: String(count) },
                { label: 'Delivery', value: 'Told on WhatsApp' },
                { label: 'Subtotal', value: formatInr(subtotal), total: true },
              ]}
            />
            {available.length < lines.length ? (
              <>
                <button type="button" disabled className={`${buttonClass()} mt-5 w-full opacity-50`}>
                  Buy on WhatsApp
                </button>
                <p className="mt-2 text-sm text-text-muted">Remove the unavailable item to order.</p>
              </>
            ) : (
              <div className="mt-5 grid">
                <button type="button" onClick={orderOnWhatsApp} className={buttonClass()}>
                  <WhatsAppIcon className="size-5" />
                  Buy on WhatsApp
                </button>
              </div>
            )}
            <button type="button" onClick={chatOnWhatsApp} className={`${buttonClass('outline')} mt-3 w-full`}>
              Chat on WhatsApp
            </button>
            <Link href={routes.products.list()} className={`${buttonClass('outline')} mt-3 w-full`}>
              Continue shopping
            </Link>
          </section>
        </div>
      )}
      <Notice>Your cart is saved in this browser.</Notice>
    </div>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 15 ---
// import { SignInPrompt } from '@/shared/ui/sign-in-prompt';

// --- was at line 30 ---
// /** The visitor's cart. The subtotal is for display: the server works out every amount charged. */
// export function GuestCartView({ catalogue }: { catalogue: GuestCatalogueItem[] }) {

// --- was at line 121 ---
//                 { label: 'Delivery', value: 'Shown at checkout' },

// --- was at line 128 ---
//                   Go to checkout

// --- was at line 130 ---
//                 <p className="mt-2 text-sm text-text-muted">Remove the unavailable item to check out.</p>

// --- was at line 134 ---
//                 <SignInPrompt
//                   className={buttonClass()}
//                   title="Sign in to check out"
//                   description="An account lets you pay, follow your order and get delivery updates. Your cart stays on this device."
//                   next={routes.checkout()}
//                 >
//                   Go to checkout
//                 </SignInPrompt>

// --- was at line 150 ---
//       <Notice>Your cart is saved in this browser. It joins your account when you sign in.</Notice>
