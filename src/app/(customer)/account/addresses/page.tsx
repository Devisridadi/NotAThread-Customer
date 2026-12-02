import type { Metadata } from 'next';
import { getSiteSettings } from '@/modules/content';
import { AddressBook, getAddresses } from '@/modules/identity';

export const metadata: Metadata = { title: 'Addresses' };

export default async function AddressesPage() {
  const [addresses, settings] = await Promise.all([getAddresses(), getSiteSettings()]);

  return (
    <AddressBook addresses={addresses} deliveryNote={`Local delivery in ${settings.serviceAreas.join(' and ')}. We also deliver worldwide, with the charge added after you order.`} />
  );
}
