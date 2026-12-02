import type { Order } from '@nat/contracts/entities';
import { formatInr } from '@/shared/lib/format';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import { PAYMENT_STATUS_LABELS, priceRows, showsPayment } from '../order-labels';
import { ReceiptButton } from './receipt-button';

interface PaymentPanelProps {
  order: Order;
  /** How the order is paid for, shown before the payment status. */
  method: string;
}

/** Amounts and payment status of an order. */
export function PaymentPanel({ order, method }: PaymentPanelProps) {
  return (
    <Panel
      title="Payment"
      description={`${method} · ${showsPayment(order) ? PAYMENT_STATUS_LABELS[order.paymentStatus] : 'Nothing was charged'}`}
    >
      <SummaryList rows={priceRows(order.pricing)} />
      {(order.status !== 'cancelled' || order.paidPaise > 0) && (
        <div className="mt-4 border-t border-border pt-4">
          <SummaryList
            rows={[
              { label: 'Paid', value: formatInr(order.paidPaise) },
              { label: 'Balance due', value: formatInr(order.balancePaise) },
              ...(order.refundedPaise > 0 ? [{ label: 'Refunded', value: formatInr(order.refundedPaise) }] : []),
            ]}
          />
        </div>
      )}
      <ReceiptButton orderRef={order.ref} />
    </Panel>
  );
}
