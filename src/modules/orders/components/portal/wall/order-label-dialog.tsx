'use client';

import type { FileRef, Order } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { buttonClass } from '@/shared/ui/button-link';
import { Media } from '@/shared/ui/media';
import { PAYMENT_STATUS_LABELS, showsPayment } from '../../order-labels';
import { OrderStatusBadge } from '../order-status-badge';
import styles from './order-wall.module.css';

interface OrderLabelDialogProps {
  order: Order;
  image: FileRef | null;
  tone: number;
  onClose: () => void;
}

/** A frame lifted off the wall: it turns over to show the order on its back. */
export function OrderLabelDialog({ order, image, tone, onClose }: OrderLabelDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [turned, setTurned] = useState(false);
  const titleId = useId();
  const facts = [
    ['Placed', formatDate(order.placedAt)],
    ['Delivered', order.deliveredAt && formatDate(order.deliveredAt)],
    ['Cancelled', order.cancelledAt && formatDate(order.cancelledAt)],
    ['Payment', showsPayment(order) && PAYMENT_STATUS_LABELS[order.paymentStatus]],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  useEffect(() => {
    ref.current?.showModal();
    // The front shows for a moment, then the frame turns.
    const timer = window.setTimeout(() => setTurned(true), 120);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A press on the dimmed page around the frame puts it back.
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] overflow-visible bg-transparent p-0 text-text backdrop:bg-night/75"
    >
      <div className={styles.stage}>
        <div className={styles.card} data-turned={turned || undefined}>
          <div aria-hidden="true" className={`${styles.face} flex items-center justify-center`}>
            <div className="w-full rounded-lg bg-brand p-3 shadow-2xl">
              <div className="bg-surface p-3">
                <Media image={image} tone={tone} sizes="22rem" className="aspect-square w-full" decorative eager />
              </div>
            </div>
          </div>
          <div className={`${styles.face} ${styles.back} rounded-lg bg-brand p-3 shadow-2xl`}>
            <div className="max-h-[80dvh] overflow-y-auto rounded border border-dashed border-accent bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id={titleId} className="text-2xl font-semibold text-brand">
                  {order.ref}
                </h2>
                <OrderStatusBadge status={order.status} />
              </div>
              <ul aria-label="Items" className="mt-4 space-y-2 border-y border-border py-3 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4">
                    <span>
                      {item.nameSnapshot} <span className="text-text-muted">× {item.quantity}</span>
                    </span>
                    <span>{formatInr(item.lineTotalPaise)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-1.5 text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-text-muted">{label}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 border-t border-border pt-2 text-lg font-semibold">
                  <dt>Total</dt>
                  <dd>{formatInr(order.pricing.totalPaise)}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-col gap-3">
                <Link href={routes.orders.detail(order.ref)} className={buttonClass()}>
                  View order
                </Link>
                <button type="button" onClick={() => ref.current?.close()} className={buttonClass('outline')}>
                  Put it back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
