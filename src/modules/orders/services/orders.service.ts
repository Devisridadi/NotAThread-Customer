import type { IsoDateTime, Order, OrderItem, Paise, PriceBreakdown, Uuid } from '@nat/contracts/entities';
import type { OrderStatus, PaymentStatus } from '@nat/contracts/enums';

/*
 * SAMPLE DATA for the orders made from accepted custom and bulk quotations. They are connected with the
 * custom-order work (task 13). Shop orders are read from the API: see orders.server.ts.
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
  {
    ...order({
      ref: 'NAT-CUS-000029',
      status: 'delivered',
      paymentStatus: 'paid',
      items: [item('custom', 'Sample custom name mat', 4500)],
      placedAt: '2026-09-08T05:00:00Z',
      productionStartedAt: '2026-09-10T05:00:00Z',
      deliveredAt: '2026-09-24T11:00:00Z',
    }),
    type: 'custom',
    customOrderId: 'request-NAT-CUS-000029',
    quotationVersionId: 'quotation-NAT-CUS-000029-1',
    pricing: {
      subtotalPaise: 450000,
      discountPaise: 0,
      deliveryChargePaise: 0,
      taxPaise: 0,
      totalPaise: 450000,
      appliedPromotions: [],
      deliveryRule: 'quotation',
    },
    paidPaise: 450000,
    balancePaise: 0,
    canCustomerCancel: false,
  },
];

/** Every order made from an accepted quotation. */
export async function getCustomOrderDeliveries(): Promise<Order[]> {
  return CUSTOM_ORDERS;
}

/** The order behind an accepted custom or bulk request. */
export async function getCustomOrderDelivery(ref: string): Promise<Order | null> {
  return CUSTOM_ORDERS.find((entry) => entry.ref === ref) ?? null;
}

