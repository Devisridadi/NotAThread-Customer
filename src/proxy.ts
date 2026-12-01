import { SESSION_COOKIES } from '@nat/contracts/auth';
import { routes } from '@nat/contracts/routes';
import { safeInternalPath } from '@nat/contracts/safe-path';
import { NextResponse, type NextRequest } from 'next/server';
import { signInSkipped, whoIs } from '@/shared/lib/session-check';

/**
 * Sends the browser elsewhere without letting it remember the answer: a remembered redirect, replayed
 * by the Back button, would trap a visitor between a page and the sign-in form.
 */
function redirectTo(path: string, request: NextRequest, setCookies: string[] = []) {
  const response = NextResponse.redirect(new URL(path, request.url), 303);
  response.headers.set('Cache-Control', 'no-store');
  for (const cookie of setCookies) response.headers.append('Set-Cookie', cookie);
  return response;
}

/**
 * The customer pages need a signed-in customer; the API is asked each time. Public pages are not
 * matched, so they work even when there is no backend. The customer pages check again when they render,
 * and the API checks every call for itself.
 */
export async function proxy(request: NextRequest) {
  if (signInSkipped()) return NextResponse.next();

  const { pathname, searchParams } = request.nextUrl;
  const onSignIn = pathname === routes.auth.login();
  // The sign-in page only needs a look when it was asked to continue somewhere.
  const next = onSignIn && !searchParams.has('step') ? safeInternalPath(searchParams.get('next')) : null;
  if (onSignIn && !next) return NextResponse.next();

  const answer = await whoIs(
    request.cookies.get(SESSION_COOKIES.customer)?.value,
    request.headers.get('x-forwarded-for'),
  );

  if (onSignIn) {
    // Someone already signed in goes straight on.
    return next && answer.state === 'ok' ? redirectTo(next, request, answer.setCookies) : NextResponse.next();
  }

  if (answer.state === 'ok') {
    const response = NextResponse.next();
    // A session that is in use is kept alive.
    for (const cookie of answer.setCookies) response.headers.append('Set-Cookie', cookie);
    return response;
  }

  const query = new URLSearchParams(request.nextUrl.search);
  // Added by Next.js to its own page requests; it is not part of the address.
  query.delete('_rsc');
  const asked = `${pathname}${query.size > 0 ? `?${query}` : ''}`;
  const login = new URLSearchParams({
    next: asked,
    ...(answer.state === 'unavailable' ? { problem: 'unavailable' } : {}),
  });
  return redirectTo(`${routes.auth.login()}?${login}`, request, answer.setCookies);
}

export const config = {
  matcher: [
    '/home/:path*',
    '/cart/:path*',
    '/checkout/:path*',
    '/account/:path*',
    '/custom-orders/:path*',
    '/bulk-orders/:path*',
    '/login',
  ],
};
