'use client';

import type { Notification } from '@nat/contracts/entities';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { usePublishHeaderCount } from '@/shared/lib/header-counts';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { NotificationItem } from './notification-item';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
] as const;

type Filter = (typeof FILTERS)[number]['key'];

/** Read state stays on screen only until the API exists. */
export function NotificationList({ notifications }: { notifications: Notification[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [allRead, setAllRead] = useState(false);

  const isUnread = (item: Notification) => !allRead && item.readAt === null;
  const unreadCount = notifications.filter(isUnread).length;
  usePublishHeaderCount('unread', unreadCount);
  const shown = filter === 'all' ? notifications : notifications.filter(isUnread);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          label="Show notifications"
          options={FILTERS.map((entry) =>
            entry.key === 'unread' ? { key: entry.key, label: `${entry.label} (${unreadCount})` } : entry,
          )}
          value={filter}
          onChange={setFilter}
        />
        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={() => setAllRead(true)}
          className={`${buttonClass('outline')} disabled:pointer-events-none disabled:opacity-50`}
        >
          <CheckCheck aria-hidden="true" className="size-4" />
          Mark all as read
        </button>
      </div>
      <p role="status" className="sr-only">
        {allRead && 'All notifications marked as read.'}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-6" />}
          title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
          description="Updates about your orders and requests appear here."
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-3">
          {shown.map((item) => (
            <li key={item.id} className="grid">
              <NotificationItem item={item} unread={isUnread(item)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
