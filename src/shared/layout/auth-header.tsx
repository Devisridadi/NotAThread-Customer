import { routes } from '@nat/contracts/routes';
import { ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { MobileNav } from './mobile-nav';
import { PUBLIC_NAV } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

/** Header of the sign-in pages: the public links, across the whole width. */
export function AuthHeader() {
  const mobileLinks = [...PUBLIC_NAV, { label: 'Sign in', href: routes.auth.login() }];

  return (
    <header className="sticky inset-x-0 top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 2xl:px-12">
        <Wordmark className="h-12" eager />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {PUBLIC_NAV.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-hover hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <Link href={routes.auth.login()} aria-label="Sign in" className={`${ICON_LINK} max-lg:hidden`}>
            <UserRound aria-hidden="true" className="size-5" />
          </Link>
          <Link href={routes.cart()} aria-label="Cart" className={ICON_LINK}>
            <ShoppingBag aria-hidden="true" className="size-5" />
          </Link>
          <MobileNav links={mobileLinks} />
        </div>
      </div>
    </header>
  );
}
