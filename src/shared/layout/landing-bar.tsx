import { routes } from '@nat/contracts/routes';
import { ArrowRight, Heart, Search, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { MobileNav } from './mobile-nav';
import { NavDropdown } from './nav-dropdown';
import { LANDING_NAV, type NavLink } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

/** The header of the landing page, as drawn in the approved mock-up. */
export function LandingBar({ collectionLinks }: { collectionLinks: NavLink[] }) {
  const [home, ...rest] = LANDING_NAV;
  const custom = [
    { label: 'Custom order', href: routes.customOrders.new() },
    { label: 'Bulk order', href: routes.customOrders.newBulk() },
  ];
  const mobileLinks = [
    home!,
    { label: 'Collections', href: routes.landingCollections() },
    ...rest,
    { label: 'Shop', href: routes.products.list() },
    ...custom,
    { label: 'Wishlist', href: routes.account.wishlist() },
    { label: 'Sign in', href: routes.auth.login() },
  ];

  return (
    <div className="flex h-16 items-center justify-between gap-3 px-4 lg:grid lg:h-24 lg:grid-cols-[1fr_auto_1fr] lg:px-[3.9vw]">
      <div className="justify-self-start">
        <Wordmark className="h-12 xl:h-[4.5rem]" sizes="8rem" eager />
      </div>

      <nav aria-label="Main" className="hidden lg:block">
        <ul className="flex items-center gap-6 text-[0.95rem] xl:gap-12 xl:text-base">
          <li>
            <Link
              href={home!.href}
              aria-current="page"
              className="relative inline-flex min-h-11 items-center after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:bg-current"
            >
              {home!.label}
            </Link>
          </li>
          <li>
            <NavDropdown label="Collections" links={[...collectionLinks, ...custom]} />
          </li>
          {rest.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-brand-hover hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-0.5 justify-self-end xl:gap-2">
        <Link href={routes.products.list()} aria-label="Search products" className={ICON_LINK}>
          <Search aria-hidden="true" className="size-5 xl:size-6" strokeWidth={1.4} />
        </Link>
        <Link href={routes.account.wishlist()} aria-label="Wishlist" className={`${ICON_LINK} max-sm:hidden`}>
          <Heart aria-hidden="true" className="size-5 xl:size-6" strokeWidth={1.4} />
        </Link>
        <Link href={routes.cart()} aria-label="Cart" className={ICON_LINK}>
          <ShoppingBag aria-hidden="true" className="size-5 xl:size-6" strokeWidth={1.4} />
        </Link>
        <Link
          href={routes.products.list()}
          className="ml-2 hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-text px-5 text-sm font-medium text-bg hover:opacity-90 lg:inline-flex xl:ml-4"
        >
          Shop Now
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.6} />
        </Link>
        <MobileNav links={mobileLinks} />
      </div>
    </div>
  );
}
