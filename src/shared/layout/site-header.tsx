import Link from 'next/link';
import { Container } from '@/shared/ui/container';
import { GuestCartLink } from './guest-cart-link';
import { HeaderShell } from './header-shell';
import { LandingBar } from './landing-bar';
import { MobileNav } from './mobile-nav';
import { NavDropdown } from './nav-dropdown';
import { PUBLIC_NAV, type NavLink } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

/**
 * `collectionLinks` fills the landing page's Collections menu. `shopCollectionLinks` fills the shop pages'
 * Collections menu; without it that item opens the shop page, never the landing page.
 */
export function SiteHeader({
  collectionLinks = [],
  shopCollectionLinks = [],
}: {
  collectionLinks?: NavLink[];
  shopCollectionLinks?: NavLink[];
}) {
  const page = (
    <Container className="flex h-16 items-center justify-between gap-4">
      <Wordmark className="h-14" eager />
      <nav aria-label="Main" className="hidden lg:block">
        <ul className="flex items-center gap-8 text-sm font-medium">
          {PUBLIC_NAV.map((link) => (
            <li key={link.label}>
              {link.label === 'Collections' && shopCollectionLinks.length > 0 ? (
                <NavDropdown label="Collections" links={shopCollectionLinks} className="min-h-11 hover:text-brand-hover hover:underline" />
              ) : (
                <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-brand-hover hover:underline">
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-1">
        <GuestCartLink className={ICON_LINK} />
        <MobileNav links={PUBLIC_NAV} />
      </div>
    </Container>
  );

  return <HeaderShell landing={<LandingBar collectionLinks={collectionLinks} />} page={page} />;
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 1 ---
// import { routes } from '@nat/contracts/routes';
// import { UserRound } from 'lucide-react';

// --- was at line 16 ---
//   const mobileLinks = [...PUBLIC_NAV, { label: 'Sign in', href: routes.auth.login() }];

// --- was at line 33 ---
//         <Link href={routes.auth.login()} aria-label="Sign in" className={`${ICON_LINK} max-lg:hidden`}>
//           <UserRound aria-hidden="true" className="size-5" />
//         </Link>

// --- was at line 37 ---
//         <MobileNav links={mobileLinks} />
