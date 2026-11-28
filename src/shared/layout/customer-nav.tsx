'use client';

import { routes } from '@nat/contracts/routes';
import { Bell, Brush, Heart, House, LogOut, MapPin, Package, UserRound, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { CUSTOMER_NAV } from './nav-links';

const ICONS: Record<string, LucideIcon> = {
  [routes.home()]: House,
  [routes.orders.list()]: Package,
  [routes.customOrders.list()]: Brush,
  [routes.account.wishlist()]: Heart,
  [routes.account.notifications()]: Bell,
  [routes.account.addresses()]: MapPin,
  [routes.account.profile()]: UserRound,
};

const ITEM = 'flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-sm font-medium';

/** Account menu: a side column on large screens, a swipeable row on small ones. */
export function CustomerNav() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the current page in view in the small-screen row, without scrolling the page.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector('[aria-current="page"]')?.parentElement;
    if (!list || !current) return;
    list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  // The profile path is the start of every account path, so it must match exactly.
  const isActive = (href: string) =>
    pathname === href || (href !== routes.account.profile() && pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Account" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <ul
        ref={listRef}
        className="relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1.5 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
      >
        {CUSTOMER_NAV.map((link) => {
          const active = isActive(link.href);
          const Icon = ICONS[link.href];
          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`${ITEM} ${
                  active
                    ? 'bg-brand text-brand-contrast'
                    : 'border border-border bg-surface hover:border-brand lg:border-transparent lg:bg-transparent'
                }`}
              >
                {Icon && <Icon aria-hidden="true" className="size-4" />}
                {link.label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-3 lg:border-t lg:border-border lg:pt-3">
          <Link href={routes.auth.login()} className={`${ITEM} text-text-muted hover:text-brand`}>
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </Link>
        </li>
      </ul>
    </nav>
  );
}
