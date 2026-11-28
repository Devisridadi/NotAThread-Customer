import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSiteSettings } from '@/modules/content';
import { AddAddress, getAddresses } from '@/modules/identity';
import { CheckoutView, getCheckoutPricing } from '@/modules/orders';
import { getCartLines } from '../_lib/cart-lines';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const [lines, addresses, settings] = await Promise.all([getCartLines(), getAddresses(), getSiteSettings()]);
  if (lines.length === 0) redirect(routes.cart());

  const items = lines.map((line) => line.item);

  return (
    <CheckoutView
      items={items}
      pricing={await getCheckoutPricing(items)}
      addresses={addresses}
      deliveryNote={`We deliver in ${settings.serviceAreas.join(' and ')}.`}
      addAddress={<AddAddress />}
    />
  );
}
