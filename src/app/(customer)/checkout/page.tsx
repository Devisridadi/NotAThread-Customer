import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSiteSettings } from '@/modules/content';
import { AddAddress, getAddresses, getCurrentUser } from '@/modules/identity';
import { CheckoutView, getCheckoutQuote } from '@/modules/orders';
import { firstParam, getCartLines, type SearchParams } from '../_lib/cart-lines';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage({ searchParams }: { searchParams: SearchParams }) {
  const [query, lines, addresses, settings, user] = await Promise.all([
    searchParams,
    getCartLines(),
    getAddresses(),
    getSiteSettings(),
    getCurrentUser(),
  ]);
  if (lines.length === 0) redirect(routes.cart());

  const sample = firstParam(query.sample);
  const quote = await getCheckoutQuote(lines.map((line) => line.item), sample);

  return (
    <CheckoutView
      key={sample}
      quote={quote}
      addresses={addresses}
      // `?sample=mobile-required` shows what a new Google account sees.
      mobileRequired={user.mobileE164 === null || sample === 'mobile-required'}
      deliveryNote={`We deliver in ${settings.serviceAreas.join(' and ')}.`}
      addAddress={<AddAddress />}
    />
  );
}
