'use client';

import { apiPaths } from '@nat/contracts/auth';
import type { Address } from '@nat/contracts/entities';
import type { CheckoutQuote } from '@nat/contracts/orders';
import { routes } from '@nat/contracts/routes';
import { Banknote } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ApiError, apiRequest } from '@/shared/lib/api-client';
import { formatInr } from '@/shared/lib/format';
import { placeOrder, quoteCheckout } from '@/shared/lib/shop-api';
import { buttonClass } from '@/shared/ui/button-link';
import { Confirmation } from '@/shared/ui/confirmation';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import { priceRows } from '../order-labels';

const FORM_ID = 'checkout-form';
const CHOICE =
  'flex cursor-pointer gap-3 rounded-2xl border border-border p-4 has-checked:border-brand has-checked:bg-surface-muted';
const GENERIC = 'Something went wrong. Please try again.';

interface CheckoutViewProps {
  addresses: Address[];
  /** True for an account without a mobile number, which is needed before the first order. */
  mobileRequired: boolean;
  deliveryNote: string;
  /** The "add an address" control, supplied by the page from the identity module. */
  addAddress: ReactNode;
}

const newKey = () => `web-${crypto.randomUUID()}`;

/** Checkout. Every amount comes from the server's quote; the browser sends only choices, never prices. */
export function CheckoutView({ addresses, mobileRequired: needsMobile, deliveryNote, addAddress }: CheckoutViewProps) {
  const preferred = addresses.find((address) => address.isDefault) ?? addresses[0];
  const [chosenId, setAddressId] = useState('');
  // The list can change while the page is open, when an address is added.
  const addressId = addresses.some((address) => address.id === chosenId) ? chosenId : (preferred?.id ?? '');

  const [coupon, setCoupon] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [priceMoved, setPriceMoved] = useState(false);
  const [mobileSaved, setMobileSaved] = useState(!needsMobile);
  const [mobileError, setMobileError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);
  // One key for each attempt: a repeated press or a retry after a bad connection sends the same one.
  const attempt = useRef(newKey());

  const load = async (code: string | null) => {
    if (!addressId) return;
    setLoading(true);
    try {
      setQuote(await quoteCheckout({ addressId, couponCode: code }));
      setProblem(null);
    } catch (failure) {
      setProblem(failure instanceof ApiError ? failure.message : GENERIC);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(coupon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressId, coupon]);

  const applyCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCoupon(couponInput.trim().toUpperCase() || null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (placing) return;
    const data = new FormData(event.currentTarget);
    setPlacing(true);
    setProblem(null);
    try {
      if (!mobileSaved) {
        const mobile = String(data.get('mobile') ?? '').trim();
        try {
          await apiRequest(apiPaths.me.profile, { method: 'PATCH', body: { mobile } });
          setMobileSaved(true);
          setMobileError(null);
        } catch (failure) {
          setMobileError(failure instanceof ApiError ? failure.message : GENERIC);
          return;
        }
      }
      // A fresh look at the price right before ordering: if it moved, the customer sees the new total first.
      const fresh = await quoteCheckout({ addressId, couponCode: coupon });
      if (!fresh.canPlace || !fresh.quoteToken) {
        setQuote(fresh);
        return;
      }
      if (quote && fresh.pricing.totalPaise !== quote.pricing.totalPaise) {
        setQuote(fresh);
        setPriceMoved(true);
        return;
      }
      const order = await placeOrder(
        { addressId, couponCode: coupon, quoteToken: fresh.quoteToken, note: String(data.get('note') ?? '').trim() || null },
        attempt.current,
      );
      setPlaced(order.ref);
    } catch (failure) {
      if (failure instanceof ApiError) {
        setProblem(failure.message);
        if (failure.code === 'PRICE_CHANGED') setPriceMoved(true);
        if (failure.code !== 'UNAVAILABLE') {
          // The answer was definite, so the next press is a new attempt.
          attempt.current = newKey();
          await load(coupon);
        }
      } else setProblem(GENERIC);
    } finally {
      setPlacing(false);
    }
  };

  if (placed) {
    return (
      <Confirmation
        title="Order placed"
        message={`Thank you! Your order number is ${placed}. You pay in cash when it arrives. We have emailed you the details.`}
      >
        <Link href={routes.orders.detail(placed)} className={buttonClass()}>
          View my order
        </Link>
        <Link href={routes.customerProducts.list()} className={buttonClass('outline')}>
          Continue shopping
        </Link>
      </Confirmation>
    );
  }

  const outsideArea = quote ? !quote.serviceable : false;
  const stockProblems = quote?.lines.filter((line) => line.issue !== null) ?? [];
  // A missing mobile number is fixed in the form below, so it does not block the button by itself.
  const otherProblems = quote?.problems.filter((item) => !item.startsWith('Add your mobile')) ?? [];
  const blocked = addresses.length === 0 || !quote || loading || otherProblems.length > 0 || (!mobileSaved ? false : !quote.canPlace);
  const couponMessage = quote?.coupon && !quote.coupon.valid ? quote.coupon.message : null;
  const couponOk = quote?.coupon?.valid ? `Code ${quote.coupon.code} applied.` : null;

  return (
    <>
      <PageHeader title="Checkout" description="Check your address and total, then place the order." />
      <div className="mb-6 space-y-3 empty:mb-0">
        <Notice tone="warning">{problem}</Notice>
        <Notice tone="warning">
          {priceMoved && 'A price or the delivery charge changed since you last looked. Check the new total, then place the order again.'}
        </Notice>
        {stockProblems.length > 0 && (
          <Notice tone="warning">
            {stockProblems.map((line) => `${line.name}: ${line.message}`).join(' ')}{' '}
            <Link href={routes.cart()} className="font-semibold underline underline-offset-4">
              Change your cart
            </Link>{' '}
            to continue.
          </Notice>
        )}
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
                      {quote?.notServiceableMessage ?? 'We do not deliver to this address yet.'} Choose another address, or{' '}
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
              {!mobileSaved && (
                <Panel title="Your mobile number" description="Needed before your first order.">
                  <MobileField form={FORM_ID} className="sm:max-w-sm" error={mobileError ?? undefined} />
                </Panel>
              )}
              <Panel title="Payment">
                <label className={CHOICE}>
                  <input type="radio" form={FORM_ID} name="paymentMethod" value="cod" defaultChecked className="mt-1 size-5 shrink-0 accent-brand" />
                  <span className="flex-1 text-sm">
                    <span className="block font-semibold">Cash on delivery</span>
                    <span className="text-text-muted">Pay when your order arrives.</span>
                  </span>
                  <Banknote aria-hidden="true" className="size-5 shrink-0 text-brand" />
                </label>
              </Panel>
              <Panel title="Order note">
                <form id={FORM_ID} method="post" onSubmit={submit}>
                  <TextAreaField label="Anything we should know?" name="note" maxLength={300} />
                </form>
              </Panel>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <Panel title="Your order">
            {!quote ? (
              <p role="status" className="text-sm text-text-muted">
                {loading ? 'Checking your total…' : addresses.length === 0 ? 'Add an address to see your total.' : 'We could not check your total.'}
              </p>
            ) : (
              <>
                <ul className="mb-4 space-y-3 border-b border-border pb-4 text-sm" aria-busy={loading}>
                  {quote.lines.map((line) => (
                    <li key={line.id} className="flex justify-between gap-4">
                      <span>
                        {line.name} <span className="text-text-muted">× {line.quantity}</span>
                        {line.issue && <span className="block font-semibold text-danger">{line.message}</span>}
                      </span>
                      <span>{formatInr(line.lineTotalPaise)}</span>
                    </li>
                  ))}
                </ul>
                <form onSubmit={applyCoupon} className="mb-4 space-y-3 border-b border-border pb-4">
                  <div className="flex items-end gap-2">
                    <TextField
                      label="Coupon code"
                      name="couponCode"
                      autoComplete="off"
                      autoCapitalize="characters"
                      value={couponInput}
                      onChange={(event) => setCouponInput(event.target.value)}
                      className="min-w-0 flex-1"
                    />
                    <button type="submit" disabled={loading} className={`${buttonClass('outline')} min-h-12`}>
                      Apply
                    </button>
                  </div>
                  <Notice tone="warning">{couponMessage}</Notice>
                  <Notice tone="success">{couponOk}</Notice>
                </form>
                <SummaryList
                  rows={
                    outsideArea
                      ? [
                          { label: 'Subtotal', value: formatInr(quote.pricing.subtotalPaise) },
                          { label: 'Delivery', value: 'Not available here' },
                        ]
                      : priceRows(quote.pricing)
                  }
                />
              </>
            )}
            <button
              type="submit"
              form={FORM_ID}
              disabled={blocked || placing}
              className={`${buttonClass()} mt-5 w-full disabled:pointer-events-none disabled:opacity-50`}
            >
              {placing ? 'Placing your order…' : quote && quote.canPlace ? `Place order · ${formatInr(quote.pricing.totalPaise)}` : 'Place order'}
            </button>
            {quote && otherProblems.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-text-muted">
                {otherProblems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <Link
              href={routes.cart()}
              className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold text-brand underline underline-offset-4"
            >
              Back to cart
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}
