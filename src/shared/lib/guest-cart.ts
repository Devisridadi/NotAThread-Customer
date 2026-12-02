import { useMemo, useSyncExternalStore } from 'react';

/*
 * The cart of someone who has not signed in (ARCHITECTURE.md D16): product choices and quantities
 * only, kept in this browser. Prices are always looked up again. Once the API exists, signing in
 * merges it into the account's cart.
 */

export interface GuestCartEntry {
  productId: string;
  variantId: string;
  quantity: number;
  /** Answers to the product's questions, such as names to stitch. */
  customisation: Record<string, string> | null;
}

const KEY = 'nat-guest-cart';
const MAX_QUANTITY = 99;

const listeners = new Set<() => void>();
/** Used when the browser does not allow storage. */
let memory = '';

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function write(entries: GuestCartEntry[]) {
  memory = JSON.stringify(entries);
  try {
    window.localStorage.setItem(KEY, memory);
  } catch {
    // The copy in memory lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Changes made in another tab.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Stored text can be old or edited by hand, so only well-formed entries are kept. */
function parse(saved: string): GuestCartEntry[] {
  if (!saved) return [];
  try {
    const list: unknown = JSON.parse(saved);
    if (!Array.isArray(list)) return [];
    return list.filter(
      (item): item is GuestCartEntry =>
        typeof item?.productId === 'string' &&
        typeof item.variantId === 'string' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= MAX_QUANTITY &&
        (item.customisation === null ||
          (typeof item.customisation === 'object' && Object.values(item.customisation).every((v) => typeof v === 'string'))),
    );
  } catch {
    return [];
  }
}

/** One line of the cart: the same choice with different wording is a separate line. */
export const guestLineKey = (entry: GuestCartEntry) => `${entry.variantId}|${JSON.stringify(entry.customisation)}`;

export function addToGuestCart(entry: GuestCartEntry): void {
  const entries = parse(read());
  const key = guestLineKey(entry);
  const found = entries.find((item) => guestLineKey(item) === key);
  write(
    found
      ? entries.map((item) =>
          item === found ? { ...item, quantity: Math.min(item.quantity + entry.quantity, MAX_QUANTITY) } : item,
        )
      : [...entries, entry],
  );
}

export function setGuestQuantity(key: string, quantity: number): void {
  write(parse(read()).map((item) => (guestLineKey(item) === key ? { ...item, quantity } : item)));
}

export function removeFromGuestCart(key: string): void {
  write(parse(read()).filter((item) => guestLineKey(item) !== key));
}

/** The cart, or null while it is not known yet (on the server and during the first paint). */
export function useGuestCart(): GuestCartEntry[] | null {
  const saved = useSyncExternalStore<string | null>(subscribe, read, () => null);
  return useMemo(() => (saved === null ? null : parse(saved)), [saved]);
}

/** The saved visitor cart, read once (for joining it to an account at sign-in). */
export function readGuestCart(): GuestCartEntry[] {
  return parse(read());
}

export function clearGuestCart(): void {
  write([]);
}
