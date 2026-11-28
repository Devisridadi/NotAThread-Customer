import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/shared/layout/site-header';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
    </>
  );
}
