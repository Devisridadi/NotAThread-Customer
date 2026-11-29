import type { Order } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { ORDER_STATUS_LABELS } from '../order-labels';

const FINISHED: Order['status'][] = ['delivered', 'cancelled'];

/** One line about the newest order that is still on its way, or nothing. */
export function OrderInProgress({ orders }: { orders: Order[] }) {
  const order = orders
    .filter((item) => !FINISHED.includes(item.status))
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))[0];
  if (!order) return null;

  return (
    <Link
      href={routes.orders.detail(order.ref)}
      className="inline-flex min-h-11 max-w-full items-center gap-2.5 rounded-xl bg-surface-muted px-4 py-2 text-sm text-text transition hover:bg-border"
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
      <span className="min-w-0">
        Latest order <span className="whitespace-nowrap">{order.ref}</span>: <strong className="font-semibold">{ORDER_STATUS_LABELS[order.status]}</strong>
      </span>
      <span className="shrink-0 font-semibold text-brand">View</span>
    </Link>
  );
}
