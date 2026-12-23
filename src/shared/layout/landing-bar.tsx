import { routes } from '@nat/contracts/routes';
import { ArrowRight, Search, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { LandingMenu, LandingMobileMenu } from './landing-menu';
import { LANDING_NAV, type LandingNavLink, type NavLink } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

/** The header of the landing page, as drawn in the approved mock-up. */
export function LandingBar({ collectionLinks }: { collectionLinks: NavLink[] }) {
  const [home, ...rest] = LANDING_NAV;
  // Both open WhatsApp.
  const custom = [
    { label: 'Custom order', href: routes.customOrders.new() },
    { label: 'Bulk order', href: routes.customOrders.newBulk() },
  ];
  const mobileLinks: LandingNavLink[] = [
    home!,
    { key: 'collections', label: 'Collections', href: routes.landingCollections() },
    ...rest,
    { label: 'Shop', href: routes.products.list() },
    ...custom,
  ];

  return (
    <div className="flex h-16 items-center justify-between gap-3 px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-[3.9vw]">
      {/* Fades in after the hero's logo has gone (header-shell.tsx). Keyboard focus shows it. */}
      <div className="justify-self-start transition-[opacity,translate] duration-500 ease-standard in-data-brand-hidden:pointer-events-none in-data-brand-hidden:-translate-y-1 in-data-brand-hidden:opacity-0 focus-within:translate-y-0 focus-within:opacity-100">
        <Wordmark className="h-14" sizes="5.5rem" eager />
      </div>

      <LandingMenu home={home!} links={rest} menuLinks={[...collectionLinks, ...custom]} />

      <div className="flex items-center gap-0.5 justify-self-end xl:gap-1">
        {/* Search and Shop Now open the same page, so mid-size laptops show one of them to make room. */}
        <Link href={routes.products.list()} aria-label="Search products" className={`${ICON_LINK} max-[22.5rem]:hidden xl:max-[90rem]:hidden`}>
          <Search aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </Link>
        <Link href={routes.guestCart()} aria-label="Cart" className={ICON_LINK}>
          <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </Link>
        <Link
          href={routes.products.list()}
          className="ml-1 hidden min-h-10 items-center gap-2 whitespace-nowrap rounded-full bg-text px-4 text-sm font-medium text-bg hover:opacity-90 xl:inline-flex xl:ml-2"
        >
          Shop Now
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.6} />
        </Link>
        <LandingMobileMenu links={mobileLinks} />
      </div>
    </div>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 2 ---
// import { ArrowRight, Heart, Search, ShoppingBag, UserRound } from 'lucide-react';

// --- was at line 13 ---
//   // The wishlist and requests need an account, so a visitor signs in first.
//   const wishlist = routes.auth.loginThen(routes.account.wishlist());

// --- was at line 16 ---
//     { label: 'Custom order', href: routes.auth.loginThen(routes.customOrders.new()) },
//     { label: 'Bulk order', href: routes.auth.loginThen(routes.customOrders.newBulk()) },

// --- was at line 25 ---
//     { label: 'Wishlist', href: wishlist },
//     { label: 'Sign in', href: routes.auth.login() },

// --- was at line 43 ---
//         <Link href={wishlist} aria-label="Wishlist" className={`${ICON_LINK} max-sm:hidden`}>
//           <Heart aria-hidden="true" className="size-5" strokeWidth={1.5} />
//         </Link>

// --- was at line 49 ---
//         <Link
//           href={routes.auth.login()}
//           className="ml-1 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-text/50 px-3.5 text-sm font-medium text-text transition-colors hover:border-hero-peach hover:text-hero-peach xl:ml-2 xl:min-h-10 xl:px-4"
//         >
//           <UserRound aria-hidden="true" className="size-4 shrink-0 max-[90rem]:hidden" strokeWidth={1.6} />
//           Sign in
//         </Link>
