'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CUSTOMER_NAV } from './nav-links';

export function CustomerNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account">
      <ul className="flex flex-wrap gap-2 lg:flex-col">
        {CUSTOMER_NAV.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-full px-4 text-sm font-medium ${
                  active ? 'bg-brand text-brand-contrast' : 'border border-border bg-surface hover:border-brand'
                }`}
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
