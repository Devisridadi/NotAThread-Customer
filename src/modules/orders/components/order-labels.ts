import type { Order, PriceBreakdown } from '@nat/contracts/entities';
import type { OrderStatus, PaymentStatus } from '@nat/contracts/enums';
import { formatInr } from '@/shared/lib/format';
import type { SummaryRow } from '@/shared/ui/summary-list';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: 'Order placed',
  confirmed: 'Order confirmed',
  in_production: 'In production',
  quality_check: 'Quality check',
  ready_for_delivery: 'Ready for delivery',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Not paid yet',
  partially_paid: 'Partly paid',
  paid: 'Paid',
  partially_refunded: 'Partly refunded',
  refunded: 'Refunded',
};

/** A cancelled order with nothing paid has no payment to report. */
export function showsPayment(order: Order): boolean {
  return order.status !== 'cancelled' || order.paymentStatus !== 'unpaid';
}

export function priceRows(pricing: PriceBreakdown): SummaryRow[] {
  return [
    { label: 'Subtotal', value: formatInr(pricing.subtotalPaise) },
    ...(pricing.discountPaise > 0 ? [{ label: 'Discount', value: `−${formatInr(pricing.discountPaise)}` }] : []),
    // A quotation without a separate delivery charge says nothing about delivery.
    ...(pricing.deliveryRule === 'quotation' && pricing.deliveryChargePaise === 0
      ? []
      : [
          {
            label: 'Delivery',
            value: pricing.deliveryRule === 'to_be_quoted' ? 'To be added' : pricing.deliveryChargePaise === 0 ? 'Free' : formatInr(pricing.deliveryChargePaise),
          },
        ]),
    ...(pricing.taxPaise > 0 ? [{ label: 'Tax', value: formatInr(pricing.taxPaise) }] : []),
    { label: pricing.deliveryRule === 'to_be_quoted' ? 'Total before delivery' : 'Total', value: formatInr(pricing.totalPaise), total: true },
  ];
}
