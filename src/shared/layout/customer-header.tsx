import { routes } from '@nat/contracts/routes';
import { Bell, Heart, ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { CountLink } from './count-link';
import { CustomerTopNav } from './customer-top-nav';
import { MobileNav } from './mobile-nav';
import { CUSTOMER_NAV, CUSTOMER_SHOP_NAV } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

interface CustomerHeaderProps {
  cartCount: number;
  unreadCount: number;
}

/** Header of the signed-in pages. */
export function CustomerHeader({ cartCount, unreadCount }: CustomerHeaderProps) {
  return (
    <header className="nat-glass-bar sticky inset-x-0 top-0 z-40 border-b border-border">
      <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6 2xl:px-12">
        <Wordmark className="h-12" href={routes.home()} eager />
        <CustomerTopNav />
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
          <MobileNav links={[...CUSTOMER_SHOP_NAV, ...CUSTOMER_NAV]} />
        </div>
      </div>
    </header>
  );
}
