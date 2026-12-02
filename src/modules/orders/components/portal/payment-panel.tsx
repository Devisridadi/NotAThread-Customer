import type { Order } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { formatInr } from '@/shared/lib/format';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import { PAYMENT_STATUS_LABELS, priceRows, showsPayment } from '../order-labels';
import { ReceiptButton } from './receipt-button';

interface PaymentPanelProps {
  /** `paymentInstructions` is the shop's own words on how to pay it, when money is due. */
  order: Order & { paymentInstructions?: string | null };
}

/** Amounts and payment status of an order, and what the customer should do next about paying. */
export function PaymentPanel({ order }: PaymentPanelProps) {
  const open = order.status !== 'cancelled';
  const due = open && !order.deliveryPending && order.balancePaise > 0;

  return (
    <Panel title="Payment" description={showsPayment(order) ? PAYMENT_STATUS_LABELS[order.paymentStatus] : 'Nothing was charged'}>
      <SummaryList rows={priceRows(order.pricing)} />
      {(open || order.paidPaise > 0) && (
        <div className="mt-4 border-t border-border pt-4">
          <SummaryList
            rows={[
              { label: 'Paid', value: formatInr(order.paidPaise) },
              ...(order.deliveryPending ? [] : [{ label: 'Balance due', value: formatInr(order.balancePaise) }]),
              ...(order.refundedPaise > 0 ? [{ label: 'Refunded', value: formatInr(order.refundedPaise) }] : []),
            ]}
          />
        </div>
      )}
      {open && order.deliveryPending && (
        <p className="mt-4 border-t border-border pt-4 text-sm leading-6">
          We are working out the delivery charge to your address. We will tell you the new total, and you can pay after that.
        </p>
      )}
      {due && (
        <div className="mt-4 border-t border-border pt-4 text-sm leading-6">
          <h3 className="font-semibold">How to pay</h3>
          {order.paymentInstructions ? (
            <p className="mt-1 whitespace-pre-line break-words">{order.paymentInstructions}</p>
          ) : (
            <p className="mt-1">
              <Link href={routes.customerContact()} className="font-semibold underline underline-offset-4">
                Contact us
              </Link>{' '}
              and we will tell you how to pay.
            </p>
          )}
          <p className="mt-2 text-text-muted">
            Mention {order.ref} with your payment. We record it here once it reaches us.
            {order.status === 'placed' && ' We confirm your order after that.'}
          </p>
        </div>
      )}
      <ReceiptButton orderRef={order.ref} />
    </Panel>
  );
}
