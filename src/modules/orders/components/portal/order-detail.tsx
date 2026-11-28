import type { FileRef, Order, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatInr } from '@/shared/lib/format';
import { Media } from '@/shared/ui/media';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import { PAYMENT_STATUS_LABELS, priceRows, showsPayment } from '../order-labels';
import { OrderActions } from './order-actions';
import { OrderStatusBadge } from './order-status-badge';
import { OrderTimeline } from './order-timeline';

interface OrderDetailProps {
  order: Order;
  /** Product pictures, by product id. */
  images: Record<Uuid, FileRef>;
  needsProduction: boolean;
}

export function OrderDetail({ order, images, needsProduction }: OrderDetailProps) {
  const address = order.shippingAddress;

  return (
    <>
      <Link
        href={routes.orders.list()}
        className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All orders
      </Link>
      <PageHeader
        title={order.ref}
        description={`Placed on ${formatDate(order.placedAt)}`}
        action={<OrderStatusBadge status={order.status} />}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <Panel title="Progress">
            <OrderTimeline order={order} needsProduction={needsProduction} />
            {order.cancelReason && <p className="mt-5 text-sm text-text-muted">{order.cancelReason}</p>}
          </Panel>
          <Panel title="Items">
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <Media
                    image={images[item.productId] ?? null}
                    sizes="5rem"
                    className="size-16 shrink-0 rounded-2xl sm:size-20"
                    decorative
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.nameSnapshot}</p>
                    {item.variantSnapshot && <p className="text-sm text-text-muted">{item.variantSnapshot}</p>}
                    <p className="text-sm text-text-muted">
                      {formatInr(item.unitPricePaise)} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">{formatInr(item.lineTotalPaise)}</p>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Delivery address">
            <address className="text-sm not-italic leading-6">
              {address.recipientName}
              <br />
              {[address.line1, address.line2, address.landmark].filter(Boolean).join(', ')}
              <br />
              {address.city}, {address.state} {address.pinCode}
              <br />
              {address.phoneE164}
            </address>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel
            title="Payment"
            description={
              showsPayment(order)
                ? `Cash on delivery · ${PAYMENT_STATUS_LABELS[order.paymentStatus]}`
                : 'Cash on delivery · Nothing was charged'
            }
          >
            <SummaryList rows={priceRows(order.pricing)} />
            {order.status !== 'cancelled' && (
              <div className="mt-4 border-t border-border pt-4">
                <SummaryList
                  rows={[
                    { label: 'Paid', value: formatInr(order.paidPaise) },
                    { label: 'Balance due', value: formatInr(order.balancePaise) },
                  ]}
                />
              </div>
            )}
          </Panel>
          <OrderActions order={order} />
        </div>
      </div>
    </>
  );
}
