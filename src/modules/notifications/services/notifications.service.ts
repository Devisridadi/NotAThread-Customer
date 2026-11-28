import type { Notification } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';

/* SAMPLE DATA. Replace with a call to GET /notifications once the API exists. */
const NOTIFICATIONS: Notification[] = [
  {
    id: 'sample-notification-1',
    type: 'quotation_sent',
    title: 'Sample: quotation ready',
    body: 'A quotation for request NAT-CUS-000045 is waiting for your reply.',
    linkPath: routes.customOrders.detail('NAT-CUS-000045'),
    readAt: null,
    createdAt: '2026-11-27T10:00:00Z',
  },
  {
    id: 'sample-notification-2',
    type: 'order_status',
    title: 'Sample: order in production',
    body: 'Order NAT-ORD-000123 is now being made.',
    linkPath: routes.orders.detail('NAT-ORD-000123'),
    readAt: null,
    createdAt: '2026-11-25T08:30:00Z',
  },
  {
    id: 'sample-notification-3',
    type: 'order_status',
    title: 'Sample: order confirmed',
    body: 'Order NAT-ORD-000123 has been confirmed.',
    linkPath: routes.orders.detail('NAT-ORD-000123'),
    readAt: '2026-11-22T09:00:00Z',
    createdAt: '2026-11-21T12:15:00Z',
  },
];

/** Newest first. */
export async function getNotifications(): Promise<Notification[]> {
  return NOTIFICATIONS;
}
