import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getCartEntries } from '@/modules/cart';
import { getCurrentUser } from '@/modules/identity';
import { getNotifications } from '@/modules/notifications';
import { CustomerHeader } from '@/shared/layout/customer-header';
import { CustomerNav } from '@/shared/layout/customer-nav';
import './customer-glass.css';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/*
 * These pages need a signed-in customer. The proxy checks every request; this layout checks again when
 * it renders, and the API checks every call for itself.
 */
export default async function CustomerLayout({ children }: { children: ReactNode }) {
  await getCurrentUser();
  const [cart, notifications] = await Promise.all([getCartEntries(), getNotifications()]);

  return (
    <div className="nat-glass-scope flex min-h-dvh flex-col">
      {/* Soft coloured light behind the glass panels. Drawn once; it never moves. */}
      <div aria-hidden="true" className="nat-glass-backdrop" />
      <CustomerHeader
        cartCount={cart.reduce((sum, entry) => sum + entry.quantity, 0)}
        unreadCount={notifications.filter((item) => item.readAt === null).length}
      />
      {/* Fills the screen: the account menu is a column at the left edge on large screens. */}
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-1">
        <CustomerNav />
        {/* A size container, so that pages choose their columns from the room beside the menu. */}
        <main id="main" className="@container min-w-0 px-4 pb-12 pt-3 sm:px-6 lg:px-8 lg:pt-8 2xl:px-12">
          {children}
        </main>
      </div>
    </div>
  );
}
