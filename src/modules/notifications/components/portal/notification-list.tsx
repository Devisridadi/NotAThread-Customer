'use client';

import type { Notification } from '@nat/contracts/entities';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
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
  const shown = filter === 'all' ? notifications : notifications.filter(isUnread);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show notifications" className="flex gap-2">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`min-h-11 rounded-full px-5 text-sm font-semibold ${
                filter === key ? 'bg-brand text-brand-contrast' : 'border border-border bg-surface hover:border-brand'
              }`}
            >
              {label}
              {key === 'unread' && ` (${unreadCount})`}
            </button>
          ))}
        </div>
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
        <ul className="space-y-3">
          {shown.map((item) => (
            <li key={item.id}>
              <NotificationItem item={item} unread={isUnread(item)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
