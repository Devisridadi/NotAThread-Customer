/** Browser calls to the API: the CSRF token, failures and answers. */
import { safeInternalPath } from '@nat/contracts/safe-path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiRequest, UNREACHABLE } from '@/shared/lib/api-client';

const api = vi.fn<typeof fetch>();
const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const page = { cookie: '' };
const header = (call: number, name: string) => (api.mock.calls[call]![1]!.headers as Record<string, string>)[name];

beforeEach(() => {
  api.mockReset();
  page.cookie = '';
  vi.stubGlobal('fetch', api);
  vi.stubGlobal('document', page);
});

describe('apiRequest', () => {
  it('reads without a token', async () => {
    api.mockResolvedValue(json(200, { data: { google: false } }));
    await expect(apiRequest('/auth/providers')).resolves.toEqual({ google: false });
    expect(api).toHaveBeenCalledTimes(1);
    expect(api.mock.calls[0]![0]).toBe('/api/v1/auth/providers');
  });

  it('asks for a token before the first change', async () => {
    api.mockResolvedValueOnce(json(200, { data: { csrfToken: 'fresh' } }));
    api.mockResolvedValueOnce(json(200, { data: { ok: true } }));
    await apiRequest('/auth/login', { method: 'POST', body: { a: 1 } });
    expect(api.mock.calls[0]![0]).toBe('/api/v1/auth/csrf');
    expect(header(1, 'X-CSRF-Token')).toBe('fresh');
    expect(header(1, 'Content-Type')).toBe('application/json');
  });

  it('uses the token of the cookie, and tries once more when it is out of date', async () => {
    page.cookie = 'other=1; nat_csrf=stale';
    api.mockResolvedValueOnce(json(403, { error: { code: 'CSRF_INVALID', message: 'old' } }));
    api.mockResolvedValueOnce(json(200, { data: { csrfToken: 'fresh' } }));
    api.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(apiRequest('/me/addresses/1', { method: 'DELETE' })).resolves.toBeUndefined();
    expect(header(0, 'X-CSRF-Token')).toBe('stale');
    expect(header(2, 'X-CSRF-Token')).toBe('fresh');
  });

  it('never repeats a change that failed for another reason', async () => {
    page.cookie = 'nat_csrf=token';
    api.mockResolvedValue(
      json(409, { error: { code: 'CONFLICT', message: 'Taken', details: [{ field: 'email', issue: 'Taken' }] } }),
    );
    const failure = await apiRequest('/me', { method: 'PATCH', body: {} }).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ status: 409, code: 'CONFLICT', details: [{ field: 'email', issue: 'Taken' }] });
    expect(api).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['no connection', () => api.mockRejectedValue(new TypeError('failed'))],
    ['an answer that is not from the API', () => api.mockResolvedValue(new Response('Internal Server Error', { status: 500 }))],
    ['a site without a backend', () => api.mockResolvedValue(new Response('<html>', { status: 404 }))],
  ])('gives a plain message for %s', async (_name, arrange) => {
    arrange();
    await expect(apiRequest('/auth/providers')).rejects.toMatchObject({ code: 'UNAVAILABLE', message: UNREACHABLE });
  });
});

describe('the return page', () => {
  it('stays on this site', () => {
    expect(safeInternalPath('/checkout')).toBe('/checkout');
    for (const bad of ['//evil.example', '/..//evil.example', 'https://evil.example']) {
      expect(safeInternalPath(bad)).toBeNull();
    }
  });
});
