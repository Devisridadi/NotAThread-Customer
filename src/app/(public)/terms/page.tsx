import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ModelCredits } from '@/shared/layout/model-credits';
import { PolicyPage, type PolicySection } from '@/shared/ui/policy-page';

export const metadata: Metadata = {
  title: 'Terms',
  description: 'The terms for ordering from Not a Thread: prices, payment, delivery, cancellation and returns.',
  alternates: { canonical: routes.terms() },
};

/* The ordering rules here are the ones the shop enforces. Change this page and its date with them. */
const SECTIONS: PolicySection[] = [
  {
    title: 'Ordering',
    points: [
      'Anyone can browse the shop. No account or sign-in is needed.',
      'You order by sending us a message on WhatsApp. An order is placed once we confirm it there.',
      'You must be 18 or over and give correct details.',
    ],
  },
  {
    title: 'Pieces and prices',
    points: [
      'Every piece is tufted by hand, so colour, shape and size can differ slightly from the pictures. Screens also show colours differently.',
      'Prices are in Indian rupees. Our receipts do not show tax lines and are not GST invoices.',
      'We tell you the delivery charge and the total on WhatsApp before you pay.',
      'If a price is clearly shown wrongly, we will tell you the correct one and you may cancel for a full refund.',
    ],
  },
  {
    title: 'Custom and bulk orders',
    points: [
      'We price these by quotation. The quotation states the price, how long it is valid, and the advance and balance. The balance is due before the order is sent out.',
      'A quotation that has been sent does not change. A new price comes as a new version, which you must accept again.',
      'When you accept a quotation it becomes an order. Please check the details first: we make the piece from what you have told us.',
      'You may only send us names, pictures and designs that you have the right to use. We may refuse a request.',
    ],
  },
  {
    title: 'Payment',
    points: [
      'There is no cash on delivery. You pay us directly, in the way we tell you on WhatsApp. We record each payment against your order.',
      'A shop order is confirmed once it is paid in full. A custom or bulk order is confirmed after the advance or full payment stated in its quotation.',
      'Never send us your card PIN, password or one-time code.',
    ],
  },
  {
    title: 'Delivery',
    points: [
      'We deliver in India and to other countries. Free delivery offers apply only to local delivery areas.',
      'Making times shown on a piece or in a quotation, and any delivery date we give, are estimates. We tell you if there is a delay.',
      'For deliveries outside India, any import duties, taxes or customs fees in your country are paid by you.',
      'Please make sure the address and phone number are correct and that someone can receive the parcel.',
    ],
  },
  {
    title: 'Cancelling an order',
    points: [
      'To cancel a shop order, message us before making has started or it is ready for delivery. After that it cannot be cancelled.',
      'Before you accept a quotation you can turn it down or withdraw your request. After you accept, contact us; we decide whether the order can still be cancelled.',
      'If we cannot fulfil an order we cancel it and refund what you paid.',
    ],
  },
  {
    title: 'Returns and refunds',
    points: [
      'If a piece arrives damaged, faulty or is not what you ordered, tell us within 7 days of delivery through the Contact page, with your order number and photos.',
      'We will then repair it, replace it or refund you. Please keep the piece and its packing until we have answered.',
      'We do not take returns for a change of mind. A custom piece can be returned only if it is damaged, faulty or not as described in the accepted quotation.',
      'Small differences that come from hand work are not faults.',
      'A refund is paid back to you directly and recorded against your order. Nothing here takes away rights the law gives you.',
    ],
  },
  {
    title: 'Reviews and content',
    points: [
      'You can send us a review after a piece is delivered. Reviews are checked before they appear, and we may decline or hide one.',
      'By sending a review you allow us to show its words and photos on the website.',
      'The Not a Thread name, logo, designs and pictures belong to us or to those credited, and may not be copied for sale.',
    ],
  },
  {
    title: 'Responsibility and law',
    points: [
      'We work to keep the website correct and available but cannot promise it will never be interrupted.',
      'As far as the law allows, our responsibility for an order is limited to the amount you paid for it.',
      'Indian law applies to these terms, and courts in Visakhapatnam have jurisdiction, without affecting consumer rights that apply where you live.',
      'The terms in force when you place an order apply to that order.',
    ],
  },
];

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms"
      updated="16 December 2026"
      intro="These terms apply when you use this website or order from Not a Thread, a maker of handmade tufted pieces in Visakhapatnam and Anakapalli, India."
      sections={SECTIONS}
    >
      <p className="mt-9">
        See also our{' '}
        <Link href={routes.privacy()} className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">
          privacy policy
        </Link>
        .
      </p>
      <ModelCredits />
    </PolicyPage>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 16 ---
//     title: 'Your account',

// --- was at line 18 ---
//       'Anyone can browse the shop and contact us. You need an account to place an order, use a wishlist or send a custom or bulk request.',
//       'You must be 18 or over, give correct details and keep your password to yourself.',
//       'We may disable an account that is misused. Orders already placed are still handled under these terms.',

// --- was at line 28 ---
//       'For local delivery areas the delivery charge is shown before you place an order. For every other address we add it after you order and tell you the new total. You can cancel instead of paying it.',

// --- was at line 44 ---
//       'There is no cash on delivery. You pay us directly after ordering, and your order page shows how. We record each payment against your order.',

// --- was at line 61 ---
//       'You can cancel a shop order yourself while it is Placed or Confirmed. Once making has started or it is ready for delivery, you can no longer cancel it yourself.',
//       'Before you accept a quotation you can reject it or withdraw your request. After you accept, only we can cancel the order: contact us.',

// --- was at line 79 ---
//       'You can review a piece after it is delivered. Reviews are checked before they appear, and we may decline or hide one.',

// --- was at line 99 ---
//       updated="3 December 2026"
