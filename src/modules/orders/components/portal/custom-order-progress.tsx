import type { Order } from '@nat/contracts/entities';
import { Panel } from '@/shared/ui/panel';
import { OrderTimeline } from './order-timeline';
import { PaymentPanel } from './payment-panel';

/** Production progress and payment of an order made from an accepted quotation. */
export function CustomOrderProgress({ order }: { order: Order }) {
  return (
    <>
      <Panel title="Progress">
        <OrderTimeline order={order} needsProduction />
      </Panel>
      <PaymentPanel order={order} method="Advance and balance, as agreed with you" />
    </>
  );
}
