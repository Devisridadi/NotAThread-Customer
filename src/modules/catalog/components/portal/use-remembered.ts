import { useMemo, useSyncExternalStore } from 'react';

/*
 * A small set of choices kept for as long as the browser tab is open, so that they are still there
 * after visiting another page.
 */

const listeners = new Set<() => void>();
/** Used when the browser does not allow storage. */
const memory = new Map<string, string>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read(key: string): string {
  try {
    return window.sessionStorage.getItem(key) ?? memory.get(key) ?? '';
  } catch {
    return memory.get(key) ?? '';
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // The copy in memory is enough until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

/** Keeps only the saved values that have the same name and type as a default. */
function merge<Value extends object>(defaults: Value, saved: string): Value {
  if (!saved) return defaults;
  try {
    const parsed = JSON.parse(saved) as Record<string, unknown>;
    const kept = Object.entries(defaults).map(([name, value]) => [
      name,
      typeof parsed?.[name] === typeof value ? parsed[name] : value,
    ]);
    return Object.fromEntries(kept) as Value;
  } catch {
    return defaults;
  }
}

/** Like `useState`, but remembered under `key`. The server always renders the defaults. */
export function useRemembered<Value extends object>(key: string, defaults: Value): [Value, (next: Value) => void] {
  const saved = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => '',
  );
  const value = useMemo(() => merge(defaults, saved), [defaults, saved]);
  return [value, (next) => write(key, JSON.stringify(next))];
}
