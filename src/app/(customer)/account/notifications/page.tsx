import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Notifications' };

export default function NotificationsPage() {
  return (
    <PageStub
      title={'Notifications'}
      description={'Updates about your orders and requests.'}
      plan="Batch 5"
    />
  );
}
