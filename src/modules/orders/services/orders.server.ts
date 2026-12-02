/** Shop orders for server components: the signed-in customer's own, from the API. */
import type { Order } from '@nat/contracts/entities';
import { shopPaths } from '@nat/contracts/paths';
import type { OrderDetail } from '@nat/contracts/orders';
import { readAsCustomer, readOptionalAsCustomer } from '@/shared/lib/current-customer';

/** Regular orders only: custom and bulk orders have their own pages. Newest first, each complete. */
export const getOrders = (): Promise<OrderDetail[]> =>
  readAsCustomer<OrderDetail[]>(`${shopPaths.orders.root}?detail=full&pageSize=50`, []);

/** One of the customer's own orders. Someone else's order, or one that does not exist, is `null`. */
export const getOrder = (ref: string): Promise<OrderDetail | null> =>
  readOptionalAsCustomer<OrderDetail>(shopPaths.orders.detail(ref));

/** What the business recorded about the delivery, with the dates taken from the order's history. */
export interface DeliveryRecord {
  method: 'own' | 'courier' | 'pickup';
  carrierName: string | null;
  trackingRef: string | null;
  trackingUrl: string | null;
  deliveryNote: string | null;
  expectedOn: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
}

export function getDeliveryRecord(order: OrderDetail): DeliveryRecord | null {
  const sent = order.history.find((event) => event.status === 'out_for_delivery');
  if (!order.delivery && !sent && !order.deliveredAt) return null;
  return {
    method: order.delivery?.method ?? 'own',
    carrierName: order.delivery?.carrierName ?? null,
    trackingRef: order.delivery?.trackingRef ?? null,
    trackingUrl: order.delivery?.trackingUrl ?? null,
    deliveryNote: order.delivery?.deliveryNote ?? null,
    expectedOn: order.delivery?.expectedOn ?? null,
    dispatchedAt: sent?.at ?? null,
    deliveredAt: order.deliveredAt,
  };
}

export type { Order };
