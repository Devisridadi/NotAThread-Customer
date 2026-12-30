/**
 * Server code only: reads public shop data from the API. A visitor needs no sign-in for it. When the
 * backend cannot be reached the answer is `null`, so a page can show an honest empty state instead of
 * failing (the hosted site may run before the backend does).
 */
import { API_PREFIX } from '@nat/contracts/auth';
import type { Pagination } from '@nat/contracts/envelope';
import { apiBase } from './session-check';

/**
 * Pages that show shop data are rebuilt at most this often, and at once when the shop changes (tag).
 * Kept long on purpose: every rebuild downloads the data from the backend, and a one-minute refresh
 * used the free hosting's whole bandwidth allowance (about 5 GB a month).
 */
const REVALIDATE_SECONDS = 1800;

export interface PublicAnswer<T> {
  data: T;
  pagination: Pagination | null;
}

export async function publicGet<T>(path: string, tags: string[] = ['catalog']): Promise<PublicAnswer<T> | null> {
  const base = apiBase();
  if (!base) return null;
  try {
    const response = await fetch(`${base}${API_PREFIX}${path}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS, tags },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { data: T; meta?: { pagination?: Pagination } };
    return { data: body.data, pagination: body.meta?.pagination ?? null };
  } catch {
    return null;
  }
}
