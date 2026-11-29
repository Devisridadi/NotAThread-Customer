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

  // The profile and home paths start other paths, so they match exactly. Collections count as home;
  // the shop and contact pages are marked in the header instead.
  const isActive = (href: string) => {
    if (pathname === href) return true;
    if (href === routes.home()) return pathname.startsWith(routes.customerCollections.detail(''));
    return href !== routes.account.profile() && pathname.startsWith(`${href}/`);
  };

  return (
    // On large screens the column runs the whole height, and the menu in it stays in view while scrolling.
    <nav aria-label="Account" className="min-w-0 lg:border-r lg:border-border lg:bg-surface/60">
      <ul
        ref={listRef}
        className="relative flex gap-2 overflow-x-auto px-4 py-1.5 sm:px-6 lg:sticky lg:top-[calc(4rem+1px)] lg:h-[calc(100dvh-4rem-1px)] lg:flex-col lg:gap-1 lg:overflow-x-hidden lg:overflow-y-auto lg:px-3 lg:py-5 2xl:pl-9"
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
                    : 'border border-border bg-surface hover:border-brand lg:border-transparent lg:bg-transparent lg:shadow-none lg:hover:bg-surface'
                }`}
              >
                {Icon && <Icon aria-hidden="true" className="size-4" />}
                {link.label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-auto lg:border-t lg:border-border lg:pt-3">
          <Link href={routes.auth.login()} className={`${ITEM} text-text-muted hover:text-brand`}>
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </Link>
        </li>
      </ul>
    </nav>
  );
}
