'use client';

import type { Address, OrderItem, PriceBreakdown } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Banknote, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { formatInr } from '@/shared/lib/format';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import { priceRows } from '../order-labels';

const FORM_ID = 'checkout-form';
const CHOICE =
  'flex cursor-pointer gap-3 rounded-2xl border border-border p-4 has-checked:border-brand has-checked:bg-surface-muted';

interface CheckoutViewProps {
  items: OrderItem[];
  pricing: PriceBreakdown;
  addresses: Address[];
  deliveryNote: string;
  /** The "add an address" control, supplied by the page from the identity module. */
  addAddress: ReactNode;
}

function Placed() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-surface px-5 py-14 text-center">
      <CircleCheck aria-hidden="true" className="size-12 text-success" />
      <h1 ref={ref} tabIndex={-1} className="text-3xl font-semibold text-brand sm:text-4xl">
        Order confirmation
      </h1>
      <p className="max-w-md text-text-muted">
        Preview: no order was placed. Once checkout is connected, your order number and details appear here.
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Link href={routes.orders.list()} className={buttonClass()}>
          View my orders
        </Link>
        <Link href={routes.products.list()} className={buttonClass('outline')}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

export function CheckoutView({ items, pricing, addresses, deliveryNote, addAddress }: CheckoutViewProps) {
  const [placed, setPlaced] = useState(false);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const preferred = addresses.find((address) => address.isDefault) ?? addresses[0];

  if (placed) return <Placed />;

  return (
    <>
      <PageHeader title="Checkout" description="Check your address and total, then place the order." />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Panel title="Delivery address" description={deliveryNote}>
            {addresses.length === 0 ? (
              <p className="mb-4 text-sm">Add a delivery address to place your order.</p>
            ) : (
              <fieldset className="mb-4 space-y-3">
                <legend className="sr-only">Choose a delivery address</legend>
                {addresses.map((address) => (
                  <label key={address.id} className={CHOICE}>
                    <input
                      type="radio"
                      form={FORM_ID}
                      name="addressId"
                      value={address.id}
                      defaultChecked={address.id === preferred?.id}
                      required
                      className="mt-1 size-5 shrink-0 accent-brand"
                    />
                    <span className="text-sm leading-6">
                      <span className="block font-semibold">{address.label}</span>
                      {address.recipientName}, {[address.line1, address.line2, address.landmark].filter(Boolean).join(', ')}
                      , {address.city} {address.pinCode}
                      <span className="block text-text-muted">{address.phoneE164}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
            {addAddress}
          </Panel>
          <Panel title="Payment">
            <label className={CHOICE}>
              <input
                type="radio"
                form={FORM_ID}
                name="paymentMethod"
                value="cod"
                defaultChecked
                className="mt-1 size-5 shrink-0 accent-brand"
              />
              <span className="flex-1 text-sm">
                <span className="block font-semibold">Cash on delivery</span>
                <span className="text-text-muted">Pay when your order arrives.</span>
              </span>
              <Banknote aria-hidden="true" className="size-5 shrink-0 text-brand" />
            </label>
          </Panel>
          <Panel title="Order note">
            <form id={FORM_ID} {...previewSubmit(() => setPlaced(true))}>
              <TextAreaField label="Anything we should know?" name="note" maxLength={500} />
            </form>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Your order">
            <ul className="mb-4 space-y-3 border-b border-border pb-4 text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4">
                  <span>
                    {item.nameSnapshot} <span className="text-text-muted">× {item.quantity}</span>
                  </span>
                  <span>{formatInr(item.lineTotalPaise)}</span>
                </li>
              ))}
            </ul>
            <form
              {...previewSubmit(() => setCouponMessage('Preview: coupon codes cannot be checked yet. The total is unchanged.'))}
              onChange={() => setCouponMessage(null)}
              className="mb-4 space-y-3 border-b border-border pb-4"
            >
              <div className="flex items-end gap-2">
                <TextField label="Coupon code" name="couponCode" autoComplete="off" autoCapitalize="characters" required className="min-w-0 flex-1" />
                <button type="submit" className={`${buttonClass('outline')} min-h-12`}>
                  Apply
                </button>
              </div>
              <Notice tone="success">{couponMessage}</Notice>
            </form>
            <SummaryList rows={priceRows(pricing)} />
            <button
              type="submit"
              form={FORM_ID}
              disabled={addresses.length === 0}
              className={`${buttonClass()} mt-5 w-full disabled:pointer-events-none disabled:opacity-50`}
            >
              Place order · {formatInr(pricing.totalPaise)}
            </button>
            <Link
              href={routes.cart()}
              className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold text-brand underline underline-offset-4"
            >
              Back to cart
            </Link>
          </Panel>
          <Notice>Preview: sample prices and delivery charge. Nothing is ordered or paid.</Notice>
        </div>
      </div>
    </>
  );
}
