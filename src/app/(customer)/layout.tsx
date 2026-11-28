import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { CustomerHeader } from '@/shared/layout/customer-header';
import { CustomerNav } from '@/shared/layout/customer-nav';
import { Container } from '@/shared/ui/container';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// TODO (API phase): redirect signed-out visitors for UX. Real authorization is enforced by the API.
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CustomerHeader />
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-16 pt-3 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10 lg:pt-8">
        <CustomerNav />
        <main id="main">{children}</main>
      </Container>
    </>
  );
}
