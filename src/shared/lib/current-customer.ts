/** For server components: the signed-in customer's data, read once for each request. */
import { apiPaths, SESSION_COOKIES } from '@nat/contracts/auth';
import type { User } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getAsVisitor, signInSkipped } from './session-check';

async function ask<T>(path: string) {
  const token = (await cookies()).get(SESSION_COOKIES.customer)?.value;
  return getAsVisitor<T>(path, token, (await headers()).get('x-forwarded-for'));
}

/**
 * The visitor's data from the API. A signed-out visitor is sent to sign in. With the local
 * skip-sign-in switch on, `sample` is shown instead.
 */
async function read<T>(path: string, sample: T): Promise<T> {
  const answer = await ask<T>(path);
  if (answer.state === 'ok') return answer.data as T;
  if (signInSkipped()) return sample;
  redirect(answer.state === 'unavailable' ? `${routes.auth.login()}?problem=unavailable` : routes.auth.login());
}

/** Like `read`, but a thing that does not exist (or belongs to someone else) is `null`. */
async function readOptional<T>(path: string): Promise<T | null> {
  const answer = await ask<T>(path);
  if (answer.state === 'ok') return answer.data as T;
  if (answer.state === 'not-found') return null;
  if (signInSkipped()) return null;
  redirect(answer.state === 'unavailable' ? `${routes.auth.login()}?problem=unavailable` : routes.auth.login());
}

export const readOptionalAsCustomer: <T>(path: string) => Promise<T | null> = cache(readOptional);

export const readAsCustomer: <T>(path: string, sample: T) => Promise<T> = cache(read);

const me = cache(() => ask<User>(apiPaths.auth.me));

/** The signed-in user, or the sign-in page. Customer pages are also protected by the proxy. */
export async function requireUser(sample: User): Promise<User> {
  const answer = await me();
  if (answer.state === 'ok') return answer.data as User;
  if (signInSkipped()) return sample;
  redirect(answer.state === 'unavailable' ? `${routes.auth.login()}?problem=unavailable` : routes.auth.login());
}
