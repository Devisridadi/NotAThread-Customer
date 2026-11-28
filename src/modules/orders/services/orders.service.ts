import type { Order, OrderItem, Paise, PriceBreakdown } from '@nat/contracts/entities';
import type { OrderStatus, PaymentStatus } from '@nat/contracts/enums';

/*
 * SAMPLE DATA (orders, prices and the delivery charge are placeholders). Replace the bodies with calls
 * to POST /checkout/quote, GET /orders and GET /orders/:ref once the API exists. The server is the
 * only place that calculates charges and decides whether an order can be cancelled.
 */

const SAMPLE_DELIVERY_PAISE: Paise = 15000;

function pricing(items: OrderItem[]): PriceBreakdown {
  const subtotalPaise = items.reduce((sum, item) => sum + item.lineTotalPaise, 0);
  return {
    subtotalPaise,
    discountPaise: 0,
    deliveryChargePaise: SAMPLE_DELIVERY_PAISE,
    taxPaise: 0,
    totalPaise: subtotalPaise + SAMPLE_DELIVERY_PAISE,
    appliedPromotions: [],
    deliveryRule: 'sample',
  };
}

function item(slug: string, name: string, priceRupees: number, quantity = 1): OrderItem {
  return {
    id: `item-${slug}`,
    productId: `prd-${slug}`,
    variantId: `var-${slug}`,
    nameSnapshot: name,
    variantSnapshot: null,
    unitPricePaise: priceRupees * 100,
    quantity,
    lineTotalPaise: priceRupees * 100 * quantity,
    customisation: null,
  };
}

interface SampleOrder {
  ref: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  placedAt: string;
  productionStartedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
}

function order(sample: SampleOrder): Order {
  const amounts = pricing(sample.items);
  const paid = sample.paymentStatus === 'paid' ? amounts.totalPaise : 0;
  return {
    id: `order-${sample.ref}`,
    type: 'regular',
    userId: 'sample-user',
    shippingAddress: {
      recipientName: 'Sample Customer',
      phoneE164: '+910000000000',
      line1: 'Flat 1, Sample Apartments',
      line2: 'Sample Street',
      landmark: null,
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      pinCode: '000000',
    },
    pricing: amounts,
    paidPaise: paid,
    balancePaise: sample.status === 'cancelled' ? 0 : amounts.totalPaise - paid,
    refundedPaise: 0,
    customOrderId: null,
    quotationVersionId: null,
    canCustomerCancel: sample.status === 'placed' || sample.status === 'confirmed',
    ...sample,
    productionStartedAt: sample.productionStartedAt ?? null,
    deliveredAt: sample.deliveredAt ?? null,
    cancelledAt: sample.cancelledAt ?? null,
    cancelReason: sample.cancelReason ?? null,
  };
}

/** Newest first. */
const ORDERS: Order[] = [
  order({
    ref: 'NAT-ORD-000125',
    status: 'placed',
    paymentStatus: 'unpaid',
    items: [item('heirloom-occasion-gift-hamper', 'The Heirloom Occasion Hamper', 3499)],
    placedAt: '2026-11-27T06:10:00Z',
  }),
  order({
    ref: 'NAT-ORD-000123',
    status: 'in_production',
    paymentStatus: 'unpaid',
    items: [item('solstice-sculpted-wave-rug', 'Solstice Sculpted Wave Rug', 8999)],
    placedAt: '2026-11-20T11:00:00Z',
    productionStartedAt: '2026-11-25T08:30:00Z',
  }),
  order({
    ref: 'NAT-ORD-000118',
    status: 'delivered',
    paymentStatus: 'paid',
    items: [item('vow-botanical-wedding-rug', 'Vow & Botanical Wedding Rug', 7499)],
    placedAt: '2026-10-28T09:00:00Z',
    productionStartedAt: '2026-10-30T09:00:00Z',
    deliveredAt: '2026-11-12T13:45:00Z',
  }),
  order({
    ref: 'NAT-ORD-000112',
    status: 'cancelled',
    paymentStatus: 'unpaid',
    items: [item('heirloom-occasion-gift-hamper', 'The Heirloom Occasion Hamper', 3499, 2)],
    placedAt: '2026-10-14T05:30:00Z',
    cancelledAt: '2026-10-14T12:00:00Z',
    cancelReason: 'Sample reason: ordered by mistake.',
  }),
];

/** Made from an accepted quotation. It reuses the request's reference (ARCHITECTURE.md D23). */
const CUSTOM_ORDERS: Order[] = [
  {
    ...order({
      ref: 'NAT-CUS-000041',
      status: 'in_production',
      paymentStatus: 'partially_paid',
      items: [item('custom', 'Sample bulk order of 20 gift mats', 17000)],
      placedAt: '2026-11-12T05:00:00Z',
      productionStartedAt: '2026-11-16T04:30:00Z',
    }),
    type: 'custom',
    customOrderId: 'request-NAT-CUS-000041',
    quotationVersionId: 'quotation-NAT-CUS-000041-1',
    // Matches the accepted quotation.
    pricing: {
      subtotalPaise: 1800000,
      discountPaise: 100000,
      deliveryChargePaise: 0,
      taxPaise: 0,
      totalPaise: 1700000,
      appliedPromotions: [],
      deliveryRule: 'quotation',
    },
    paidPaise: 500000,
    balancePaise: 1200000,
    canCustomerCancel: false,
  },
];

/** Regular orders only: custom and bulk orders have their own pages. */
export async function getOrders(): Promise<Order[]> {
  return ORDERS;
}

export async function getOrder(ref: string): Promise<Order | null> {
  return ORDERS.find((entry) => entry.ref === ref) ?? null;
}

/** The order behind an accepted custom or bulk request. */
export async function getCustomOrderDelivery(ref: string): Promise<Order | null> {
  return CUSTOM_ORDERS.find((entry) => entry.ref === ref) ?? null;
}

/** The amounts shown before an order is placed. */
export async function getCheckoutPricing(items: OrderItem[]): Promise<PriceBreakdown> {
  return pricing(items);
}
