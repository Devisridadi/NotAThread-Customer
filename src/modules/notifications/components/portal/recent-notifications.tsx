import type { Notification } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { NotificationItem } from './notification-item';

/** The latest updates, for the customer home page. */
export function RecentNotifications({ notifications }: { notifications: Notification[] }) {
  if (notifications.length === 0) return null;

  return (
    <section aria-labelledby="recent-updates-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="recent-updates-title" className="text-3xl font-semibold text-brand">
          Latest updates
        </h2>
        <Link
          href={routes.account.notifications()}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
        >
          See all<span className="sr-only"> notifications</span>
        </Link>
      </div>
      <ul className="grid gap-3 xl:grid-cols-2">
        {notifications.slice(0, 2).map((item) => (
          <li key={item.id} className="grid">
            <NotificationItem item={item} unread={item.readAt === null} />
          </li>
        ))}
      </ul>
    </section>
  );
}
