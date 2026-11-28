import { routes } from '@nat/contracts/routes';
import { Bell, Heart, ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/shared/ui/container';
import { MobileNav } from './mobile-nav';
import { CUSTOMER_NAV, PUBLIC_NAV } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

const SHORTCUTS = [
  { label: 'Wishlist', href: routes.account.wishlist(), Icon: Heart, className: '' },
  { label: 'Notifications', href: routes.account.notifications(), Icon: Bell, className: '' },
  { label: 'Cart', href: routes.cart(), Icon: ShoppingBag, className: '' },
  // On small screens the profile is reached from the account menu below the header.
  { label: 'Profile', href: routes.account.profile(), Icon: UserRound, className: 'max-lg:hidden' },
];

/** Header of the signed-in pages. */
export function CustomerHeader() {
  const shopLinks = PUBLIC_NAV.filter((link) => link.href !== routes.landingCollections());

  return (
    <header className="sticky inset-x-0 top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-2">
        <Wordmark className="h-12" eager />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-brand-hover hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center sm:gap-1">
          {SHORTCUTS.map(({ label, href, Icon, className }) => (
            <Link key={href} href={href} aria-label={label} className={`${ICON_LINK} ${className}`}>
              <Icon aria-hidden="true" className="size-5" />
            </Link>
          ))}
          <MobileNav links={[...shopLinks, ...CUSTOMER_NAV]} />
        </div>
      </Container>
    </header>
  );
}
