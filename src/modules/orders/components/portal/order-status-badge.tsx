import type { OrderStatus } from '@nat/contracts/enums';
import { StatusBadge, type BadgeTone } from '@/shared/ui/status-badge';
import { ORDER_STATUS_LABELS } from '../order-labels';

const TONES: Record<OrderStatus, BadgeTone> = {
  placed: 'info',
  confirmed: 'info',
  in_production: 'warning',
  quality_check: 'warning',
  ready_for_delivery: 'warning',
  out_for_delivery: 'warning',
  delivered: 'success',
  cancelled: 'danger',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge tone={TONES[status]}>{ORDER_STATUS_LABELS[status]}</StatusBadge>;
}
