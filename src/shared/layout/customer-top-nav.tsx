'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CUSTOMER_SHOP_NAV } from './nav-links';

/** The shop links in the customer header, on large screens. The current one is underlined. */
export function CustomerTopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-8 text-sm font-medium">
        {CUSTOMER_SHOP_NAV.map((link) => {
          // The collections are part of the shop.
          const current =
            pathname === link.href ||
            pathname.startsWith(`${link.href}/`) ||
            (link.href === routes.customerProducts.list() && pathname.startsWith(routes.customerCollections.detail('')));
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? 'page' : undefined}
                className="inline-flex min-h-11 min-w-11 items-center justify-center underline-offset-8 hover:text-brand-hover hover:underline aria-[current]:font-semibold aria-[current]:text-brand aria-[current]:underline"
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
