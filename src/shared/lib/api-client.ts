/**
 * Calls to the API from the browser. They go to this site's own `/api/v1`, which is passed on to the
 * backend, with the session cookie and, for changes, the CSRF token (ARCHITECTURE.md 4.2).
 */
import { API_PREFIX, apiPaths, CSRF_COOKIES, CSRF_HEADER, type CsrfTokenResponse } from '@nat/contracts/auth';
import type { SuccessEnvelope } from '@nat/contracts/envelope';
import type { ErrorCode, ErrorEnvelope } from '@nat/contracts/errors';

export const UNREACHABLE = 'We cannot reach the server right now. Please try again in a moment.';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** `UNAVAILABLE` means no usable answer came back. */
    readonly code: ErrorCode | 'UNAVAILABLE',
    message: string,
    readonly details: { field: string; issue: string }[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface Request {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: object;
  /** Extra headers, such as `Idempotency-Key`. */
  headers?: Record<string, string>;
}

function cookie(name: string): string | null {
  const found = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
}

async function send<T>(path: string, { method = 'GET', body, headers }: Request, token: string | null): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...headers,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { [CSRF_HEADER]: token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'UNAVAILABLE', UNREACHABLE);
  }
  if (response.status === 204) return undefined as T;
  const payload = (await response.json().catch(() => null)) as Partial<SuccessEnvelope<T> & ErrorEnvelope> | null;
  if (response.ok && payload && 'data' in payload) return payload.data as T;
  const error = payload?.error;
  if (!error) throw new ApiError(response.status, 'UNAVAILABLE', UNREACHABLE);
  throw new ApiError(response.status, error.code, error.message, error.details);
}

const newToken = async () => (await send<CsrfTokenResponse>(apiPaths.auth.csrf, {}, null)).csrfToken;

export async function apiRequest<T>(path: string, request: Request = {}): Promise<T> {
  if (!request.method || request.method === 'GET') return send<T>(path, request, null);
  const kept = cookie(CSRF_COOKIES.customer);
  const token = kept ?? (await newToken());
  try {
    return await send<T>(path, request, token);
  } catch (error) {
    // An out-of-date token is refused before anything happens, so one new try is safe.
    if (!(error instanceof ApiError && error.code === 'CSRF_INVALID' && kept)) throw error;
    return send<T>(path, request, await newToken());
  }
}
