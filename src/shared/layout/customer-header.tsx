import { routes } from '@nat/contracts/routes';
import { Bell, Heart, ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/shared/ui/container';
import { CountLink } from './count-link';
import { MobileNav } from './mobile-nav';
import { CUSTOMER_NAV, PUBLIC_NAV } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

interface CustomerHeaderProps {
  cartCount: number;
  unreadCount: number;
}

/** Header of the signed-in pages. */
export function CustomerHeader({ cartCount, unreadCount }: CustomerHeaderProps) {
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
          <Link href={routes.account.wishlist()} aria-label="Wishlist" className={ICON_LINK}>
            <Heart aria-hidden="true" className="size-5" />
          </Link>
          <CountLink
            href={routes.account.notifications()}
            label="Notifications"
            countKey="unread"
            initial={unreadCount}
            noun="unread"
            className={ICON_LINK}
          >
            <Bell aria-hidden="true" className="size-5" />
          </CountLink>
          <CountLink
            href={routes.cart()}
            label="Cart"
            countKey="cart"
            initial={cartCount}
            noun={cartCount === 1 ? 'item' : 'items'}
            className={ICON_LINK}
          >
            <ShoppingBag aria-hidden="true" className="size-5" />
          </CountLink>
          {/* On small screens the profile is reached from the account menu below the header. */}
          <Link href={routes.account.profile()} aria-label="Profile" className={`${ICON_LINK} max-lg:hidden`}>
            <UserRound aria-hidden="true" className="size-5" />
          </Link>
          <MobileNav links={[...shopLinks, ...CUSTOMER_NAV]} />
        </div>
      </Container>
    </header>
  );
}
