'use client';

import type { FileRef, Order, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ChevronRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { Media } from '@/shared/ui/media';
import { PAYMENT_STATUS_LABELS, showsPayment } from '../order-labels';
import { OrderStatusBadge } from './order-status-badge';
import { OrderWall } from './wall/order-wall';

const FILTERS = [
  { key: 'all', label: 'All', matches: () => true },
  { key: 'active', label: 'Active', matches: (o: Order) => o.status !== 'delivered' && o.status !== 'cancelled' },
  { key: 'delivered', label: 'Delivered', matches: (o: Order) => o.status === 'delivered' },
  { key: 'cancelled', label: 'Cancelled', matches: (o: Order) => o.status === 'cancelled' },
] as const;

type Filter = (typeof FILTERS)[number]['key'];

const VIEWS = [
  { key: 'wall', label: 'Gallery' },
  { key: 'list', label: 'List' },
] as const;

interface OrderListProps {
  orders: Order[];
  /** Product pictures, by product id. */
  images: Record<Uuid, FileRef>;
}

export function OrderList({ orders, images }: OrderListProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [view, setView] = useState<(typeof VIEWS)[number]['key']>('wall');
  const active = FILTERS.find((entry) => entry.key === filter) ?? FILTERS[0];
  const shown = orders.filter(active.matches);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between gap-3">
        <FilterTabs label="Show orders" options={FILTERS} value={filter} onChange={setFilter} />
        <FilterTabs label="View orders as" options={VIEWS} value={view} onChange={setView} />
      </div>
      <p role="status" className="sr-only">
        {shown.length === 1 ? '1 order shown' : `${shown.length} orders shown`}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" />}
          title={filter === 'all' ? 'No orders yet' : `No ${active.label.toLowerCase()} orders`}
          description="Orders you place appear here."
          action={
            <Link href={routes.products.list()} className={buttonClass()}>
              Browse products
            </Link>
          }
        />
      ) : view === 'wall' ? (
        // A new key hangs the frames again for a new set of orders.
        <OrderWall key={filter} orders={shown} images={images} />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))] gap-3">
          {shown.map((order) => (
            <li key={order.id} className="grid">
              <Link
                href={routes.orders.detail(order.ref)}
                className="flex items-center gap-4 rounded-3xl border border-border bg-surface p-4 transition hover:border-brand hover:shadow-lg sm:p-5"
              >
                <Media
                  image={images[order.items[0]?.productId ?? ''] ?? null}
                  sizes="6rem"
                  className="size-16 shrink-0 self-start rounded-2xl sm:size-24 sm:self-center"
                  decorative
                />
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <OrderStatusBadge status={order.status} />
                  <span className="font-semibold">{order.ref}</span>
                  <span className="text-sm text-text-muted">
                    {order.items.map((item) => `${item.nameSnapshot} × ${item.quantity}`).join(', ')}
                  </span>
                  <span className="text-sm">
                    <span className="font-semibold">{formatInr(order.pricing.totalPaise)}</span>
                    <span className="text-text-muted">
                      {' '}
                      · {formatDate(order.placedAt)}
                      {showsPayment(order) && ` · ${PAYMENT_STATUS_LABELS[order.paymentStatus]}`}
                    </span>
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
