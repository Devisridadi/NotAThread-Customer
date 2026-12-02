/** Notification calls made from the browser. */
import type { UnreadCount } from '@nat/contracts/notifications';
import { shopPaths } from '@nat/contracts/paths';
import { apiRequest } from '@/shared/lib/api-client';

export const fetchUnreadCount = () => apiRequest<UnreadCount>(shopPaths.notifications.unreadCount);
export const markRead = (id: string) => apiRequest<void>(shopPaths.notifications.read(id), { method: 'POST' });
export const markAllRead = () => apiRequest<void>(shopPaths.notifications.readAll, { method: 'POST' });
