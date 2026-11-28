import type { OrderStatus } from '@nat/contracts/enums';
import { ORDER_STATUS_LABELS } from '../order-labels';

const TONES: Record<OrderStatus, string> = {
  placed: 'text-info',
  confirmed: 'text-info',
  in_production: 'text-warning',
  quality_check: 'text-warning',
  ready_for_delivery: 'text-warning',
  out_for_delivery: 'text-warning',
  delivered: 'text-success',
  cancelled: 'text-danger',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full border border-current bg-surface px-3 py-1 text-xs font-semibold ${TONES[status]}`}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
