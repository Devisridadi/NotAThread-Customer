'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { clearGuestCart, readGuestCart } from '@/shared/lib/guest-cart';
import { mergeCart } from '@/shared/lib/shop-api';

/**
 * Joins the cart a visitor filled before signing in to their account (D16). It runs once when a customer
 * page opens, whichever way they signed in. The visitor cart is cleared only after the server has it.
 */
export function GuestCartMerger() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const entries = readGuestCart();
    if (entries.length === 0) return;
    mergeCart(entries.map(({ variantId, quantity, customisation }) => ({ variantId, quantity, customisation })))
      .then(() => {
        clearGuestCart();
        router.refresh();
      })
      .catch(() => {
        // The visitor cart stays where it is and is tried again next time.
      });
  }, [router]);

  return null;
}
