import type { Notification } from '@nat/contracts/entities';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/shared/lib/format';

export function NotificationItem({ item, unread, onOpen }: { item: Notification; unread: boolean; onOpen?: () => void }) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={`mt-2 size-2.5 shrink-0 rounded-full ${unread ? 'bg-accent' : 'bg-transparent'}`}
      />
      <span className="min-w-0 flex-1">
        {unread && <span className="sr-only">Unread. </span>}
        <span className={`block ${unread ? 'font-semibold' : 'font-medium'}`}>{item.title}</span>
        <span className="mt-0.5 block text-sm text-text-muted">{item.body}</span>
        <time dateTime={item.createdAt} className="mt-1 block text-xs text-text-muted">
          {formatDate(item.createdAt)}
        </time>
      </span>
      {item.linkPath && <ChevronRight aria-hidden="true" className="size-4 shrink-0 self-center text-text-muted" />}
    </>
  );
  const box = `flex items-start gap-3 rounded-2xl border border-border p-4 ${unread ? 'bg-surface' : 'bg-surface/50'}`;

  return item.linkPath ? (
    <Link href={item.linkPath} onClick={onOpen} className={`${box} hover:border-brand`}>
      {content}
    </Link>
  ) : onOpen && unread ? (
    <button type="button" onClick={onOpen} className={`${box} w-full text-left hover:border-brand`}>
      {content}
    </button>
  ) : (
    <div className={box}>{content}</div>
  );
}
