import type { Metadata } from 'next';
import { getNotifications, NotificationList } from '@/modules/notifications';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Notifications' };

export default async function NotificationsPage() {
  const notifications = await getNotifications();

  return (
    <>
      <PageHeader title="Notifications" description="Updates about your orders and requests." />
      <div className="max-w-3xl">
        <NotificationList notifications={notifications} />
      </div>
    </>
  );
}
