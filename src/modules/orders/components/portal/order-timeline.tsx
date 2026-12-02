import type { Order } from '@nat/contracts/entities';
import type { OrderEvent } from '@nat/contracts/orders';
import type { OrderStatus } from '@nat/contracts/enums';
import { Check, X } from 'lucide-react';
import { formatDate } from '@/shared/lib/format';
import { ORDER_STATUS_LABELS } from '../order-labels';

const STEPS: OrderStatus[] = [
  'placed',
  'confirmed',
  'in_production',
  'quality_check',
  'ready_for_delivery',
  'out_for_delivery',
  'delivered',
];

const PRODUCTION: OrderStatus[] = ['in_production', 'quality_check'];

interface OrderTimelineProps {
  order: Order & { history?: OrderEvent[] };
  /** False for orders of ready-made items, which skip the production steps. */
  needsProduction: boolean;
}

/** The progress of an order, with dates where the order records them. */
export function OrderTimeline({ order, needsProduction }: OrderTimelineProps) {
  const dates: Partial<Record<OrderStatus, string | null>> = {
    ...Object.fromEntries((order.history ?? []).map((event) => [event.status, event.at])),
    placed: order.placedAt,
    in_production: order.productionStartedAt,
    delivered: order.deliveredAt,
    cancelled: order.cancelledAt,
  };
  const cancelled = order.status === 'cancelled';
  const steps: OrderStatus[] = cancelled
    ? ['placed', 'cancelled']
    : STEPS.filter((step) => needsProduction || !PRODUCTION.includes(step));
  const current = steps.indexOf(order.status);

  return (
    <ol>
      {steps.map((step, index) => {
        const done = index <= current;
        const date = dates[step];
        const Icon = step === 'cancelled' ? X : Check;
        return (
          <li key={step} aria-current={index === current ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute bottom-0 left-4 top-8 w-0.5 -translate-x-1/2 ${index < current ? 'bg-brand' : 'bg-border'}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${
                step === 'cancelled'
                  ? 'border-danger bg-danger text-text-inverse'
                  : done
                    ? 'border-brand bg-brand text-brand-contrast'
                    : 'border-border bg-surface'
              }`}
            >
              {done && <Icon className="size-4" />}
            </span>
            <span className="pt-1">
              <span className={`block text-sm ${done ? 'font-semibold' : 'text-text-muted'}`}>
                {ORDER_STATUS_LABELS[step]}
                <span className="sr-only">{index === current ? ' (current)' : done ? ' (done)' : ' (to come)'}</span>
              </span>
              {date && (
                <time dateTime={date} className="block text-xs text-text-muted">
                  {formatDate(date)}
                </time>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
