'use client';

import type { FileRef, Order, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ChevronRight, Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { isCutout } from '@/shared/lib/photos';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { PAYMENT_STATUS_LABELS, showsPayment } from '../order-labels';
import { OrderStatusBadge } from './order-status-badge';

const FILTERS = [
  { key: 'all', label: 'All', matches: () => true },
  { key: 'active', label: 'Active', matches: (o: Order) => o.status !== 'delivered' && o.status !== 'cancelled' },
  { key: 'delivered', label: 'Delivered', matches: (o: Order) => o.status === 'delivered' },
  { key: 'cancelled', label: 'Cancelled', matches: (o: Order) => o.status === 'cancelled' },
] as const;

type Filter = (typeof FILTERS)[number]['key'];

interface OrderListProps {
  orders: Order[];
  /** Product pictures, by product id. */
  images: Record<Uuid, FileRef>;
}

/** The customer's orders as simple cards, with filters. */
export function OrderList({ orders, images }: OrderListProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const active = FILTERS.find((entry) => entry.key === filter) ?? FILTERS[0];
  const shown = orders.filter(active.matches);

  return (
    <div className="space-y-4">
      <FilterTabs label="Show orders" options={FILTERS} value={filter} onChange={setFilter} />
      <p role="status" className="sr-only">
        {shown.length === 1 ? '1 order shown' : `${shown.length} orders shown`}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" />}
          title={filter === 'all' ? 'No orders yet' : `No ${active.label.toLowerCase()} orders`}
          description="Orders you place appear here."
          action={
            <Link href={routes.customerProducts.list()} className={buttonClass()}>
              Browse products
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
          {shown.map((order, index) => (
            <li key={order.id} className="grid">
              <OrderCard order={order} image={images[order.items[0]?.productId ?? ''] ?? null} eager={index < 3} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ order, image, eager }: { order: Order; image: FileRef | null; eager: boolean }) {
  const [first, ...rest] = order.items;

  return (
    <Link
      href={routes.orders.detail(order.ref)}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand"
    >
      <span className="relative block aspect-[4/3] border-b border-border">
        {image ? (
          <span className={`absolute ${isCutout(image) ? 'inset-[10%]' : 'inset-3 overflow-hidden rounded-2xl'}`}>
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw"
              loading={eager ? 'eager' : undefined}
              className={isCutout(image) ? 'object-contain' : 'object-cover'}
            />
          </span>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-text-muted">
            <Package aria-hidden="true" className="size-10" />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col items-start gap-1.5 p-5">
        <OrderStatusBadge status={order.status} />
        <span className="font-semibold">{order.ref}</span>
        <span className="text-sm text-text-muted">
          {first && `${first.nameSnapshot} × ${first.quantity}`}
          {rest.length > 0 && ` and ${rest.length} more`}
        </span>
        <span className="text-lg font-semibold">{formatInr(order.pricing.totalPaise)}</span>
        <span className="text-sm text-text-muted">
          {formatDate(order.placedAt)}
          {showsPayment(order) && ` · ${PAYMENT_STATUS_LABELS[order.paymentStatus]}`}
        </span>
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-brand">
          View order <ChevronRight aria-hidden="true" className="size-4" />
        </span>
      </span>
    </Link>
  );
}
