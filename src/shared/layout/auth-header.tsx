'use client';

import { routes } from '@nat/contracts/routes';
import { ArrowLeft, ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PILL =
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-hero-lavender/40 bg-hero-black/70 text-sm font-medium text-hero-sand transition-colors hover:border-hero-peach hover:text-hero-peach aria-[current]:border-hero-peach';

/** The top bar of the sign-in pages: the way back, Sign in and the cart. */
export function AuthHeader() {
  const onSignIn = usePathname() === routes.auth.login();

  return (
    <header>
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6 2xl:px-12">
        <Link href={routes.landing()} className={`${PILL} px-4`}>
          <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-[22.5rem]:hidden">Back to home</span>
          <span className="min-[22.5rem]:hidden">Home</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href={routes.auth.login()} aria-current={onSignIn ? 'page' : undefined} className={`${PILL} px-4`}>
            <UserRound aria-hidden="true" className="size-4 shrink-0" />
            Sign in
          </Link>
          <Link href={routes.guestCart()} aria-label="Cart" className={`${PILL} size-11`}>
            <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </header>
  );
}
