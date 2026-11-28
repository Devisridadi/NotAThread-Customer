import { useEffect, useSyncExternalStore } from 'react';

/*
 * Lets a page tell the header what it is showing, for example after "mark all as read".
 * The value applies only while that page is open. A query cache replaces this once the API exists.
 */

export type HeaderCount = 'cart' | 'unread';

const shown = new Map<HeaderCount, number>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function set(key: HeaderCount, value: number | null) {
  if (value === null) shown.delete(key);
  else shown.set(key, value);
  listeners.forEach((listener) => listener());
}

/** The number for the header: what the open page shows, or else `initial` from the server. */
export function useHeaderCount(key: HeaderCount, initial: number): number {
  const value = useSyncExternalStore(
    subscribe,
    () => shown.get(key),
    () => undefined,
  );
  return value ?? initial;
}

export function usePublishHeaderCount(key: HeaderCount, count: number) {
  useEffect(() => {
    set(key, count);
    return () => set(key, null);
  }, [key, count]);
}
