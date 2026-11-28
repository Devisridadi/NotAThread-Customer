import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Addresses' };

export default function AddressesPage() {
  return (
    <PageStub
      title={'Addresses'}
      description={'Saved delivery addresses.'}
      plan="Batch 3"
    />
  );
}
