'use client';

import type { Product, ProductVariant } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush, Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { formatInr } from '@/shared/lib/format';
import { addToGuestCart } from '@/shared/lib/guest-cart';
import { pageForm } from '@/shared/lib/page-form';
import { ApiError } from '@/shared/lib/api-client';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { addToCart as saveToCart, removeFromWishlist, saveToWishlist } from '@/shared/lib/shop-api';
import { ButtonLink, buttonClass } from '@/shared/ui/button-link';
import { SelectField, TextAreaField, TextField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { QuantityStepper } from '@/shared/ui/quantity-stepper';
import { WhatsAppIcon } from '@/shared/ui/whatsapp-icon';
import { priceLabel } from '../public/product-card';
import type { Audience } from '../shop-routes';

const variantName = (variant: ProductVariant) =>
  [variant.size, variant.colour, variant.design].filter(Boolean).join(', ') || variant.sku;

interface ProductBuyBoxProps {
  product: Product;
  audience?: Audience;
  saved?: boolean;
  /** The shop's WhatsApp number, where a visitor's order is sent. */
  whatsapp?: string | null;
}

/**
 * Price, choices and buttons of one product. A visitor orders on WhatsApp, either this piece or a cart
 * kept in the browser.
 */
export function ProductBuyBox({ product, audience = 'customer', saved = false, whatsapp = null }: ProductBuyBoxProps) {
  const guest = audience === 'guest';
  const [variantId, setVariantId] = useState(
    () => (product.variants.find((item) => item.inStock) ?? product.variants[0])?.id,
  );
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<ReactNode>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [isSaved, setIsSaved] = useState(saved);

  const quoteOnly = product.fulfilmentType === 'quotation_only' || product.variants.length === 0;
  const variant = product.variants.find((item) => item.id === variantId);
  const available = variant?.inStock ?? false;

  const availability = quoteOnly
    ? guest
      ? 'Share your idea on WhatsApp and we will send you a price.'
      : 'Share your idea and we send a quotation to accept or reject.'
    : !available
      ? 'Out of stock'
      : product.fulfilmentType === 'made_to_order'
        ? `Made to order${product.leadTimeDays ? `, about ${product.leadTimeDays} days` : ''}`
        : `In stock${variant?.stockQuantity ? `: ${variant.stockQuantity} left` : ''}`;

  const save = async () => {
    setProblem(null);
    try {
      if (isSaved) await removeFromWishlist(product.id);
      else await saveToWishlist(product.id);
      setIsSaved(!isSaved);
      setMessage(isSaved ? `“${product.name}” removed from your wishlist.` : `“${product.name}” saved to your wishlist.`);
    } catch (failure) {
      setMessage(null);
      setProblem(failure instanceof ApiError ? failure.message : 'Something went wrong. Please try again.');
    }
  };
  const heart = (
    <>
      <Heart aria-hidden="true" className="size-4" />
      {isSaved ? 'Saved to wishlist' : 'Save to wishlist'}
    </>
  );
  // A wishlist needs an account, so visitors do not have one.
  const wishlist = guest ? null : (
    <button type="button" onClick={save} className={buttonClass('outline')}>
      {heart}
    </button>
  );

  const readAnswers = (data: FormData) =>
    product.customisationFields.flatMap((field) => {
      const value = String(data.get(field.key) ?? '').trim();
      return value ? [{ key: field.key, label: field.label, value }] : [];
    });

  /** Opens WhatsApp with this piece and the visitor's choices typed in. */
  const orderOnWhatsApp = (form: HTMLFormElement | null) => {
    // The product's required questions are answered first.
    if (form && !form.reportValidity()) return;
    const link = `${window.location.origin}${routes.products.detail(product.slug)}`;
    const lines = variant && !quoteOnly
      ? [
          'Hi Not a Thread, I would like to order:',
          `${quantity} × ${product.name}${product.variants.length > 1 ? ` (${variantName(variant)})` : ''}, ${formatInr(variant.pricePaise * quantity)}`,
          ...(form ? readAnswers(new FormData(form)).map((answer) => `${answer.label}: ${answer.value}`) : []),
          link,
        ]
      : [`Hi Not a Thread, I would like a price for: ${product.name}`, link];
    window.open(whatsappLink(whatsapp, lines.join('\n')), '_blank', 'noopener');
  };

  /** A chat about this piece, without placing an order. */
  const chatOnWhatsApp = () => {
    const link = `${window.location.origin}${routes.products.detail(product.slug)}`;
    window.open(whatsappLink(whatsapp, `Hi Not a Thread, I have a question about: ${product.name}\n${link}`), '_blank', 'noopener');
  };

  const addToCart = async (data: FormData) => {
    if (!variant) return;
    const answers = readAnswers(data).map((answer) => [answer.key, answer.value] as const);
    if (!guest) {
      setBusy(true);
      setProblem(null);
      try {
        await saveToCart({ variantId: variant.id, quantity, customisation: answers.length > 0 ? Object.fromEntries(answers) : null });
        setMessage(
          <>
            {quantity} × “{product.name}” added to your cart.{' '}
            <Link href={routes.cart()} className="font-semibold text-brand underline underline-offset-4">
              View cart
            </Link>
          </>,
        );
      } catch (failure) {
        setMessage(null);
        setProblem(failure instanceof ApiError ? failure.message : 'Something went wrong. Please try again.');
      } finally {
        setBusy(false);
      }
      return;
    }
    addToGuestCart({
      productId: product.id,
      variantId: variant.id,
      quantity,
      customisation: answers.length > 0 ? Object.fromEntries(answers) : null,
    });
    setMessage(
      <>
        {quantity} × “{product.name}” added to your cart.{' '}
        <Link href={routes.guestCart()} className="font-semibold text-brand underline underline-offset-4">
          View cart
        </Link>
      </>,
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="flex flex-wrap items-baseline gap-x-3 text-3xl font-semibold text-brand">
          {!quoteOnly && variant ? formatInr(variant.pricePaise) : priceLabel(product)}
          {!quoteOnly && variant?.comparePricePaise && (
            <s className="text-lg font-normal text-text-muted">
              <span className="sr-only">Earlier price </span>
              {formatInr(variant.comparePricePaise)}
            </s>
          )}
        </p>
        <p className={`mt-1 text-sm ${!quoteOnly && !available ? 'font-semibold text-danger' : 'text-text-muted'}`}>
          {availability}
        </p>
      </div>

      {quoteOnly ? (
        <div className="flex flex-wrap gap-3">
          {guest ? (
            <button type="button" onClick={() => orderOnWhatsApp(null)} className={buttonClass()}>
              <WhatsAppIcon className="size-5" />
              Ask price on WhatsApp
            </button>
          ) : (
            <ButtonLink href={routes.customOrders.new()}>
              <Brush aria-hidden="true" className="size-4" />
              Request a quotation
            </ButtonLink>
          )}
          {wishlist}
        </div>
      ) : (
        <form
          {...pageForm(addToCart)}
          className="space-y-5"
        >
          {product.variants.length > 1 && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Choose an option</legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((item) => (
                  <label
                    key={item.id}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium has-checked:border-brand has-checked:bg-surface-muted"
                  >
                    <input
                      type="radio"
                      name="variant"
                      value={item.id}
                      checked={item.id === variantId}
                      onChange={() => setVariantId(item.id)}
                      className="accent-brand"
                    />
                    {variantName(item)}
                    {!item.inStock && <span className="text-text-muted">(out of stock)</span>}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {product.customisationFields.map((field) => {
            if (field.type === 'select') {
              return (
                <SelectField
                  key={field.key}
                  name={field.key}
                  label={field.label}
                  required={field.required}
                  placeholder="Choose"
                  options={(field.options ?? []).map((option) => ({ value: option, label: option }))}
                />
              );
            }
            const Field = field.type === 'textarea' ? TextAreaField : TextField;
            return <Field key={field.key} name={field.key} label={field.label} required={field.required} />;
          })}

          <div className="flex flex-wrap items-center gap-3">
            <QuantityStepper name={product.name} quantity={quantity} onChange={setQuantity} />
            {guest && (
              <button
                type="button"
                disabled={!available}
                onClick={(event) => orderOnWhatsApp(event.currentTarget.form)}
                className={`${buttonClass()} disabled:opacity-50`}
              >
                <WhatsAppIcon className="size-5" />
                Buy on WhatsApp
              </button>
            )}
            <button
              type="submit"
              disabled={!available || busy}
              className={`${buttonClass(guest ? 'outline' : undefined)} disabled:opacity-50`}
            >
              <ShoppingBag aria-hidden="true" className="size-4" />
              Add to cart
            </button>
            {guest && (
              <button type="button" onClick={chatOnWhatsApp} className={buttonClass('outline')}>
                Chat on WhatsApp
              </button>
            )}
            {wishlist}
          </div>
        </form>
      )}

      <Notice tone="success">{message}</Notice>
      <Notice tone="warning">{problem}</Notice>
    </div>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 17 ---
// import { SignInPrompt } from '@/shared/ui/sign-in-prompt';

// --- was at line 25 ---
//  * Price, choices and buttons of one product. A visitor can fill a cart kept in the browser; saving and
//  * quotations ask them to sign in.

// --- was at line 28 ---
// export function ProductBuyBox({ product, audience = 'customer', saved = false }: { product: Product; audience?: Audience; saved?: boolean }) {

// --- was at line 44 ---
//     ? 'Share your idea and we send a quotation to accept or reject.'

// --- was at line 69 ---
//   const wishlist = guest ? (
//     <SignInPrompt
//       className={buttonClass('outline')}
//       title="Sign in to save pieces"
//       description="Your wishlist is kept in your account."
//       next={routes.account.wishlist()}
//     >
//       {heart}
//     </SignInPrompt>
//   ) : (

// --- was at line 84 ---
//   const addToCart = async (data: FormData) => {
//     if (!variant) return;
//     const answers = product.customisationFields.flatMap((field) => {

// --- was at line 88 ---
//       return value ? [[field.key, value] as const] : [];

// --- was at line 147 ---
//             <SignInPrompt
//               className={buttonClass()}
//               title="Sign in to ask for a quotation"
//               description="We send your quotation to your account, where you accept or reject it."
//               next={routes.customOrders.new()}
//             >
//               <Brush aria-hidden="true" className="size-4" />
//               Request a quotation
//             </SignInPrompt>

// --- was at line 213 ---
//             <button type="submit" disabled={!available || busy} className={`${buttonClass()} disabled:opacity-50`}>
