/**
 * Server code only: asks the API who a visitor is, passing on their cookie. Used by the proxy and by
 * server components. The API is the authority; nothing here trusts the cookie by itself.
 */
import { API_PREFIX, SESSION_COOKIES } from '@nat/contracts/auth';
import type { User } from '@nat/contracts/entities';

/** The backend's address. Locally port 4000; on Vercel nothing until `API_INTERNAL_URL` is set. */
export const apiBase = (): string | null =>
  process.env.API_INTERNAL_URL || (process.env.VERCEL ? null : 'http://localhost:4000');

/**
 * Lets you open the customer pages on your own computer without signing in. It works only under
 * "npm run dev": a built or deployed site always asks, whatever the variable says.
 */
export function signInSkipped(): boolean {
  return process.env.NODE_ENV === 'development' && process.env.CUSTOMER_SKIP_LOGIN === 'true';
}

export interface ApiAnswer<T> {
  state: 'ok' | 'signed-out' | 'unavailable' | 'not-found';
  data: T | null;
  /** Cookies the API wants the browser to keep or drop. */
  setCookies: string[];
}

/** A GET to the API as the visitor. Only the customer session cookie is passed on. */
export async function getAsVisitor<T>(
  path: string,
  sessionToken: string | undefined,
  forwardedFor: string | null,
): Promise<ApiAnswer<T>> {
  const nothing = (state: 'signed-out' | 'unavailable' | 'not-found', setCookies: string[] = []) => ({
    state,
    data: null,
    setCookies,
  });
  if (!sessionToken) return nothing('signed-out');
  const base = apiBase();
  if (!base) return nothing('unavailable');
  try {
    const response = await fetch(`${base}${API_PREFIX}${path}`, {
      headers: {
        Accept: 'application/json',
        Cookie: `${SESSION_COOKIES.customer}=${encodeURIComponent(sessionToken)}`,
        // So the API counts requests for each visitor, not all together.
        ...(forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {}),
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    const setCookies = response.headers.getSetCookie();
    if (response.status === 401 || response.status === 403) return nothing('signed-out', setCookies);
    if (response.status === 404) return nothing('not-found');
    if (!response.ok) return nothing('unavailable');
    const body = (await response.json()) as { data: T };
    return { state: 'ok', data: body.data, setCookies };
  } catch {
    return nothing('unavailable');
  }
}

export const whoIs = (sessionToken: string | undefined, forwardedFor: string | null) =>
  getAsVisitor<User>('/auth/me', sessionToken, forwardedFor);
