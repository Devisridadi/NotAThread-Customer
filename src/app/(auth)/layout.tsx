import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AuthShowcase, getAuthPanel } from '@/modules/identity';
import { AuthHeader } from '@/shared/layout/auth-header';
import { AuthSky } from '@/shared/layout/auth-sky';
import './auth-galaxy.css';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** The sign-in pages share the landing page's galaxy: a picture side on large screens, the form beside it. */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const panel = await getAuthPanel();

  return (
    // `nat-auth-scope` switches the page tokens to the hero palette (auth-galaxy.css).
    <div className="nat-auth-scope relative isolate flex min-h-dvh flex-col overflow-x-clip text-hero-sand">
      <AuthSky />
      <AuthHeader />
      <main id="main" className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <AuthShowcase panel={panel} />
        <div className="flex flex-col justify-center px-4 pb-8 pt-2 sm:px-6 lg:pr-[3.9vw]">{children}</div>
      </main>
    </div>
  );
}
