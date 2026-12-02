/** Server components: the signed-in customer's notifications, newest first (the latest 50). */
import type { Notification } from '@nat/contracts/entities';
import type { UnreadCount } from '@nat/contracts/notifications';
import { shopPaths } from '@nat/contracts/paths';
import { readAsCustomer } from '@/shared/lib/current-customer';

export const getNotifications = (): Promise<Notification[]> => readAsCustomer<Notification[]>(`${shopPaths.notifications.root}?pageSize=50`, []);

export async function getUnreadCount(): Promise<number> {
  return (await readAsCustomer<UnreadCount>(shopPaths.notifications.unreadCount, { unread: 0 })).unread;
}
