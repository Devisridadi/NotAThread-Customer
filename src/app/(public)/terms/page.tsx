import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { ModelCredits } from '@/shared/layout/model-credits';
import { PolicyPage, type PolicySection } from '@/shared/ui/policy-page';

export const metadata: Metadata = { title: 'Terms', alternates: { canonical: routes.terms() }, robots: { index: false } };

/* DRAFT built from the product plan (PRD 4, 5.10, 5.14 and 12). The owner must approve it before launch. */
const SECTIONS: PolicySection[] = [
  {
    title: 'Your account',
    points: [
      'Anyone can browse the shop and contact us.',
      'You need an account to place an order, use a wishlist or send a custom or bulk request.',
    ],
  },
  {
    title: 'Pieces and prices',
    points: [
      'Prices are in Indian rupees.',
      'The delivery charge is shown before you place an order.',
      'Custom and bulk orders are priced by quotation. You can accept or reject a quotation.',
    ],
    undecided: [
      'How long a quotation stays valid, and whether a final design needs your approval.',
      'Taxes and invoices.',
    ],
  },
  {
    title: 'Payment',
    points: [
      'Cash on delivery is the main way to pay at the start.',
      'Custom and bulk orders may need an advance payment.',
    ],
    undecided: ['The amount of an advance and when the balance is due.'],
  },
  {
    title: 'Delivery',
    points: ['We deliver in Visakhapatnam and Anakapalli for now.'],
    undecided: ['Exact delivery areas, delivery times and free delivery rules.'],
  },
  {
    title: 'Cancelling an order',
    points: [
      'You can cancel while making of your order has not started.',
      'Once it is in production or ready for delivery, you can no longer cancel it yourself.',
    ],
  },
  {
    title: 'Returns and refunds',
    points: ['Any refund is recorded against your order.'],
    undecided: ['Which pieces can be returned, within how many days, and how refunds are approved and paid.'],
  },
  {
    title: 'Reviews',
    points: ['Reviews are checked before they appear on the website.'],
  },
];

export default function TermsPage() {
  return (
    <PolicyPage title="Terms" sections={SECTIONS}>
      <ModelCredits />
    </PolicyPage>
  );
}
