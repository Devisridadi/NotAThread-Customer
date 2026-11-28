import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Wishlist' };

export default function WishlistPage() {
  return (
    <PageStub
      title={'Wishlist'}
      description={'Products you saved for later.'}
      plan="Batch 4"
    />
  );
}
