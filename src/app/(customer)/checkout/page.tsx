import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCart } from '@/modules/cart';
import { getSiteSettings } from '@/modules/content';
import { AddAddress, getAddresses, getCurrentUser } from '@/modules/identity';
import { CheckoutView } from '@/modules/orders';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const [cart, addresses, settings, user] = await Promise.all([getCart(), getAddresses(), getSiteSettings(), getCurrentUser()]);
  if (cart.lines.length === 0) redirect(routes.cart());

  return (
    <CheckoutView
      // A new key shows the right panels again after an address is added.
      key={addresses.map((address) => address.id).join()}
      addresses={addresses}
      mobileRequired={user.mobileE164 === null}
      deliveryNote={`Local delivery in ${settings.serviceAreas.join(' and ')}. We also deliver worldwide, with the charge added after you order.`}
      addAddress={<AddAddress />}
    />
  );
}
