import { localityLine } from '@nat/contracts/countries';
import type { FileRef, Uuid } from '@nat/contracts/entities';
import type { OrderDetail as Detail } from '@nat/contracts/orders';
import { routes } from '@nat/contracts/routes';
import { formatDate, formatInr } from '@/shared/lib/format';
import { BackLink } from '@/shared/ui/back-link';
import { Media } from '@/shared/ui/media';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import type { ReactNode } from 'react';
import type { DeliveryRecord } from '../../services/orders.server';
import { DeliveryPanel } from './delivery-panel';
import { OrderActions } from './order-actions';
import { OrderStatusBadge } from './order-status-badge';
import { OrderTimeline } from './order-timeline';
import { PaymentPanel } from './payment-panel';

interface OrderDetailProps {
  order: Detail;
  /** Product pictures, by product id. */
  images: Record<Uuid, FileRef>;
  needsProduction: boolean;
  delivery: DeliveryRecord | null;
  /** Shown under an item, by item id: the page supplies the review links of a delivered order. */
  itemExtras: Record<Uuid, ReactNode>;
}

export function OrderDetail({ order, images, needsProduction, delivery, itemExtras }: OrderDetailProps) {
  const address = order.shippingAddress;

  return (
    <>
      <BackLink href={routes.orders.list()} label="All orders" />
      <PageHeader
        title={order.ref}
        description={`Placed on ${formatDate(order.placedAt)}`}
        action={<OrderStatusBadge status={order.status} />}
      />
      {/* One column on phones, two beside the menu, three on wide screens. */}
      <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem] @3xl:grid-rows-[auto_1fr] @7xl:grid-cols-[20rem_minmax(0,1fr)_22rem] @7xl:grid-rows-1">
        <div className="@3xl:col-start-1">
          <Panel title="Progress">
            <OrderTimeline order={order} needsProduction={needsProduction} />
            {order.cancelReason && <p className="mt-5 max-w-[70ch] text-sm text-text-muted">{order.cancelReason}</p>}
          </Panel>
        </div>
        <div className="@container @3xl:col-start-1 @7xl:col-start-2 @7xl:row-start-1">
          <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
            <Panel title="Items">
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <Media
                      image={(item.productId && images[item.productId]) || null}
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
                      {itemExtras[item.id]}
                    </div>
                    <p className="font-semibold">{formatInr(item.lineTotalPaise)}</p>
                  </li>
                ))}
              </ul>
            </Panel>
            <div className="space-y-6">
              {delivery && <DeliveryPanel delivery={delivery} />}
              <Panel title="Delivery address">
                <address className="text-sm not-italic leading-6">
                  {address.recipientName}
                  <br />
                  {[address.line1, address.line2, address.landmark].filter(Boolean).join(', ')}
                  <br />
                  {localityLine(address)}
                  <br />
                  {address.phoneE164}
                </address>
              </Panel>
          </div>
          </div>
        </div>
        <div className="space-y-6 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @7xl:col-start-3 @7xl:row-span-1">
          <PaymentPanel order={order} />
          <OrderActions order={order} />
        </div>
      </div>
    </>
  );
}
