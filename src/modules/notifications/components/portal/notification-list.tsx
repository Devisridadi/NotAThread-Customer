'use client';

import type { Notification } from '@nat/contracts/entities';
import { Bell, CheckCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { usePublishHeaderCount } from '@/shared/lib/header-counts';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { Notice } from '@/shared/ui/notice';
import { markAllRead, markRead } from '../../services/notifications.client';
import { NotificationItem } from './notification-item';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
] as const;

type Filter = (typeof FILTERS)[number]['key'];

export function NotificationList({ notifications }: { notifications: Notification[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('all');
  /** Marked here, ahead of the next read from the server. */
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [allRead, setAllRead] = useState(false);
  const [problem, setProblem] = useState(false);

  const isUnread = (item: Notification) => item.readAt === null && !read.has(item.id);
  const unreadCount = notifications.filter(isUnread).length;
  usePublishHeaderCount('unread', unreadCount);

  const open = (item: Notification) => {
    if (!isUnread(item)) return;
    setRead((set) => new Set(set).add(item.id));
    markRead(item.id).then(
      () => router.refresh(),
      () => setProblem(true),
    );
  };

  const readAll = async () => {
    setProblem(false);
    try {
      await markAllRead();
      setRead(new Set(notifications.map((item) => item.id)));
      setAllRead(true);
      router.refresh();
    } catch {
      setProblem(true);
    }
  };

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
          onClick={() => void readAll()}
          className={`${buttonClass('outline')} disabled:pointer-events-none disabled:opacity-50`}
        >
          <CheckCheck aria-hidden="true" className="size-4" />
          Mark all as read
        </button>
      </div>
      <p role="status" className="sr-only">
        {allRead && 'All notifications marked as read.'}
      </p>
      <Notice tone="warning">{problem && 'That could not be saved. Please try again.'}</Notice>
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
              <NotificationItem item={item} unread={isUnread(item)} onOpen={() => open(item)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
