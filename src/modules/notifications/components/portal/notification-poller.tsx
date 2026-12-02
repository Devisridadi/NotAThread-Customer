'use client';

import { NOTIFICATION_POLL_MS } from '@nat/contracts/notifications';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { fetchUnreadCount } from '../../services/notifications.client';

/**
 * Asks for the unread count every 45 seconds, and when the person comes back to the tab (D2). When it has
 * changed, the page is read again, so the bell and the lists show the news.
 */
export function NotificationPoller({ unread }: { unread: number }) {
  const router = useRouter();
  const shown = useRef(unread);
  shown.current = unread;

  useEffect(() => {
    const look = () => {
      if (document.visibilityState !== 'visible') return;
      fetchUnreadCount().then(
        (answer) => {
          if (answer.unread !== shown.current) router.refresh();
        },
        // Tried again at the next turn.
        () => {},
      );
    };
    const timer = window.setInterval(look, NOTIFICATION_POLL_MS);
    document.addEventListener('visibilitychange', look);
    window.addEventListener('focus', look);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
      window.removeEventListener('focus', look);
    };
  }, [router]);

  return null;
}
