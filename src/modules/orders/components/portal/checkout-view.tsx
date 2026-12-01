'use client';

import type { Address } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Banknote } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { formatInr } from '@/shared/lib/format';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { Confirmation } from '@/shared/ui/confirmation';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import type { CheckoutQuote } from '../../services/orders.service';
import { priceRows } from '../order-labels';

const FORM_ID = 'checkout-form';
const CHOICE =
  'flex cursor-pointer gap-3 rounded-2xl border border-border p-4 has-checked:border-brand has-checked:bg-surface-muted';

interface CheckoutViewProps {
  quote: CheckoutQuote;
  addresses: Address[];
  /** True for an account without a mobile number, which is needed before the first order. */
  mobileRequired: boolean;
  deliveryNote: string;
  /** The "add an address" control, supplied by the page from the identity module. */
  addAddress: ReactNode;
}

export function CheckoutView({ quote, addresses, mobileRequired, deliveryNote, addAddress }: CheckoutViewProps) {
  const [placed, setPlaced] = useState(false);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const preferred = addresses.find((address) => address.isDefault) ?? addresses[0];
  const [chosenId, setAddressId] = useState('');
  // The list can change while the page is open, when an address is added.
  const addressId = addresses.some((address) => address.id === chosenId) ? chosenId : (preferred?.id ?? '');
  /** True once the server has answered that a price changed. */
  const [repriced, setRepriced] = useState(false);

  const { items, pricing } = repriced && quote.changed ? quote.changed : quote;
  const outsideArea = quote.unserviceableAddressIds.includes(addressId);
  const outOfStock = quote.unavailableItemIds.length > 0;
  const blocked = addresses.length === 0 || outsideArea || outOfStock;

  const placeOrder = () => {
    if (blocked) return;
    if (quote.changed && !repriced) setRepriced(true);
    else setPlaced(true);
  };

  if (placed) {
    return (
      <Confirmation
        title="Order confirmation"
        message="Preview: no order was placed. Once checkout is connected, your order number and details appear here."
      >
        <Link href={routes.orders.list()} className={buttonClass()}>
          View my orders
        </Link>
        <Link href={routes.customerProducts.list()} className={buttonClass('outline')}>
          Continue shopping
        </Link>
      </Confirmation>
    );
  }

  return (
    <>
      <PageHeader title="Checkout" description="Check your address and total, then place the order." />
      <div className="mb-6 empty:mb-0">
        <Notice tone="warning">
          {outOfStock && (
            <>
              An item is out of stock.{' '}
              <Link href={routes.cart()} className="font-semibold underline underline-offset-4">
                Remove it from your cart
              </Link>{' '}
              to continue.
            </>
          )}
        </Notice>
      </div>
      {/* The details beside the order summary, in two columns of their own on wide screens. */}
      <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_22rem] @7xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="@container">
          <div className="grid items-start gap-6 @4xl:grid-cols-2">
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
                        checked={address.id === addressId}
                        onChange={() => setAddressId(address.id)}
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
              <div className="mb-4 empty:mb-0">
                <Notice tone="warning">
                  {outsideArea && (
                    <>
                      We do not deliver to this address yet. Choose another one, or{' '}
                      <Link href={routes.customOrders.new()} className="font-semibold underline underline-offset-4">
                        send a custom request
                      </Link>
                      .
                    </>
                  )}
                </Notice>
              </div>
              {addAddress}
            </Panel>
            <div className="space-y-6">
              {mobileRequired && (
                <Panel title="Your mobile number" description="Needed before your first order.">
                  <MobileField form={FORM_ID} className="sm:max-w-sm" />
                </Panel>
              )}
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
                <form id={FORM_ID} {...previewSubmit(placeOrder)}>
                  <TextAreaField label="Anything we should know?" name="note" maxLength={500} />
                </form>
              </Panel>
          </div>
          </div>
        </div>
        <div className="space-y-6">
          <Panel title="Your order">
            <ul className="mb-4 space-y-3 border-b border-border pb-4 text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4">
                  <span>
                    {item.nameSnapshot} <span className="text-text-muted">× {item.quantity}</span>
                    {quote.unavailableItemIds.includes(item.id) && (
                      <span className="block font-semibold text-danger">Out of stock</span>
                    )}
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
            <SummaryList
              rows={
                outsideArea
                  ? [
                      { label: 'Subtotal', value: formatInr(pricing.subtotalPaise) },
                      { label: 'Delivery', value: 'Not available here' },
                    ]
                  : priceRows(pricing)
              }
            />
            <div className="mt-4 empty:mt-0">
              <Notice tone="warning">
                {repriced && 'A price changed since you last saw it. Check the new total, then place the order again.'}
              </Notice>
            </div>
            <button
              type="submit"
              form={FORM_ID}
              disabled={blocked}
              className={`${buttonClass()} mt-5 w-full disabled:pointer-events-none disabled:opacity-50`}
            >
              {outsideArea || outOfStock ? 'Place order' : `Place order · ${formatInr(pricing.totalPaise)}`}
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
