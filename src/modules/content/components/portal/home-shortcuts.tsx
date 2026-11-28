import { Brush, Heart, Package, ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import type { HomeShortcut } from '../../services/home.service';

const ICONS = { orders: Package, custom: Brush, wishlist: Heart, cart: ShoppingBag, profile: UserRound };

/** Tiles leading to the account pages. */
export function HomeShortcuts({ shortcuts }: { shortcuts: HomeShortcut[] }) {
  return (
    <nav aria-label="Shortcuts">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {shortcuts.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <li key={item.href} className="last:max-md:col-span-2">
              <Link
                href={item.href}
                className="flex h-full flex-col gap-1 rounded-3xl border border-border bg-surface p-4 transition hover:border-brand hover:shadow-lg"
              >
                <span
                  aria-hidden="true"
                  className="mb-2 flex size-11 items-center justify-center rounded-full bg-surface-muted text-brand"
                >
                  <Icon className="size-5" />
                </span>
                <span className="font-semibold">{item.label}</span>
                <span className="text-sm text-text-muted">{item.description}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
