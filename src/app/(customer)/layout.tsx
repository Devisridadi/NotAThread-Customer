import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { CustomerNav } from '@/shared/layout/customer-nav';
import { SiteHeader } from '@/shared/layout/site-header';
import { Container } from '@/shared/ui/container';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// TODO (Batch 3): redirect signed-out visitors for UX. Real authorization is enforced by the API.
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <Container className="grid gap-4 py-6 lg:grid-cols-[13rem_1fr] lg:gap-10">
        <CustomerNav />
        <main id="main">{children}</main>
      </Container>
    </>
  );
}
