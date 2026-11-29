'use client';

import { routes } from '@nat/contracts/routes';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useGuestCart } from '@/shared/lib/guest-cart';

/** The cart button of the public header, with the number of pieces waiting. */
export function GuestCartLink({ className }: { className: string }) {
  const count = (useGuestCart() ?? []).reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <Link
      href={routes.guestCart()}
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? 'piece' : 'pieces'}` : 'Cart'}
      className={`relative ${className}`}
    >
      <ShoppingBag aria-hidden="true" className="size-5" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[0.7rem] font-semibold leading-5 text-brand-contrast"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
