/** The protection of the customer pages (proxy.ts). */
import { NextRequest } from 'next/server';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { config, proxy } from '@/proxy';

const SITE = 'http://localhost:3000';
const request = (path: string, session?: string) =>
  new NextRequest(`${SITE}${path}`, { headers: session ? { cookie: `nat_session=${session}` } : {} });

const api = vi.fn<typeof fetch>();
const answers = (status: number, setCookie?: string) =>
  api.mockImplementation(async () => {
    const headers = new Headers({ 'content-type': 'application/json' });
    if (setCookie) headers.append('set-cookie', setCookie);
    return new Response(JSON.stringify({ data: { id: '1' } }), { status, headers });
  });

const target = (response: Response) => {
  const url = new URL(response.headers.get('location')!);
  return `${url.pathname}${url.search}`;
};
const passed = (response: Response) => response.headers.get('x-middleware-next') === '1';

beforeEach(() => {
  api.mockReset();
  vi.stubGlobal('fetch', api);
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('CUSTOMER_SKIP_LOGIN', '');
  vi.stubEnv('API_INTERNAL_URL', 'http://api.test');
});

describe('which pages are covered', () => {
  const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

  it.each([
    '/home', '/home/products', '/home/products/biscuit-rug', '/cart', '/checkout', '/account', '/account/orders/NAT-ORD-000001',
    '/custom-orders/new', '/bulk-orders/new', '/login',
  ])('covers %s', (path) => expect(matches(path)).toBe(true));

  it.each([
    '/', '/products', '/products/biscuit-rug', '/collections/wedding', '/contact', '/privacy', '/terms', '/your-cart',
    '/register', '/forgot-password', '/reset-password', '/api/v1/auth/me', '/robots.txt',
  ])('leaves %s open', (path) => expect(matches(path)).toBe(false));
});

describe('a signed-out visitor', () => {
  it('is sent to sign in and brought back, without asking the API when there is no cookie', async () => {
    const response = await proxy(request('/account/orders?page=2&_rsc=abc'));
    expect(response.status).toBe(303);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(target(response)).toBe('/login?next=%2Faccount%2Forders%3Fpage%3D2');
    expect(api).not.toHaveBeenCalled();
  });

  it('is sent to sign in when the API refuses the cookie, and the cookie is dropped', async () => {
    answers(401, 'nat_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT');
    const response = await proxy(request('/checkout', 'old'));
    expect(target(response)).toBe('/login?next=%2Fcheckout');
    expect(response.headers.get('set-cookie')).toContain('nat_session=;');
  });

  it('is sent to sign in for a session of the wrong kind', async () => {
    answers(403);
    expect((await proxy(request('/home', 'admin-token'))).status).toBe(303);
  });

  it.each([
    ['the API is down', () => api.mockRejectedValue(new Error('refused'))],
    ['the API fails', () => answers(500)],
    ['no backend is set up', () => vi.stubEnv('API_INTERNAL_URL', '') && vi.stubEnv('VERCEL', '1')],
  ])('stays out when %s', async (_name, arrange) => {
    arrange();
    const response = await proxy(request('/home', 'token'));
    expect(target(response)).toBe('/login?next=%2Fhome&problem=unavailable');
  });
});

describe('a signed-in customer', () => {
  it('passes, with only the session cookie and visitor address sent to the API', async () => {
    answers(200, 'nat_session=token; Path=/; HttpOnly');
    const incoming = new NextRequest(`${SITE}/home`, {
      headers: { cookie: 'nat_session=token; other=private', 'x-forwarded-for': '203.0.113.7' },
    });
    const response = await proxy(incoming);
    expect(passed(response)).toBe(true);
    expect(response.headers.get('set-cookie')).toContain('nat_session=token');
    const [url, init] = api.mock.calls[0]!;
    expect(url).toBe('http://api.test/api/v1/auth/me');
    expect(init!.headers).toMatchObject({ Cookie: 'nat_session=token', 'X-Forwarded-For': '203.0.113.7' });
  });

  it('goes straight on from the sign-in page to the page asked for', async () => {
    answers(200);
    const response = await proxy(request('/login?next=%2Fcustom-orders%2Fnew', 'token'));
    expect(target(response)).toBe('/custom-orders/new');
  });

  it.each(['/login', '/login?next=https%3A%2F%2Fevil.example', '/login?next=%2F%2Fevil.example', '/login?next=%2Fhome&step=add-mobile'])(
    'is shown %s as it is',
    async (path) => {
      answers(200);
      expect(passed(await proxy(request(path, 'token')))).toBe(true);
    },
  );
});

describe('the skip-sign-in switch', () => {
  it('opens the pages under "npm run dev" only when it is on', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect((await proxy(request('/home'))).status).toBe(303);
    vi.stubEnv('CUSTOMER_SKIP_LOGIN', 'true');
    expect(passed(await proxy(request('/home')))).toBe(true);
  });

  it('is ignored by a built site', async () => {
    vi.stubEnv('CUSTOMER_SKIP_LOGIN', 'true');
    expect((await proxy(request('/home'))).status).toBe(303);
  });
});
