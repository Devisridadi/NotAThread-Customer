/**
 * The Cloudflare entry. vinext's picture resizer only reads files that ship with the site, so pictures
 * uploaded in the admin (served by the backend under /api/v1/assets) are resized here. Everything else
 * goes to the site unchanged. Finished pages and pictures are kept near the visitor (edge-cache.js).
 */
import site from 'vinext/server/fetch-handler';
import { page, pageAddress, picture } from './edge-cache.js';

const UPLOADS = '/api/v1/assets/';
const MAX_WIDTH = 3840;

/** The upload asked for, or null when the request is for anything else. */
function uploadedPicture(url) {
  if (url.pathname !== '/_next/image') return null;
  // Resolved first, so "../" cannot reach another address of the backend.
  const source = new URL(url.searchParams.get('url') ?? '', url.origin);
  return source.origin === url.origin && source.pathname.startsWith(UPLOADS) ? source : null;
}

async function resize(request, env, source, params) {
  const width = Number(params.get('w'));
  if (!Number.isInteger(width) || width < 1 || width > MAX_WIDTH) return new Response('Bad width', { status: 400 });

  const api = env.API_INTERNAL_URL || 'http://localhost:4000';
  const original = await fetch(new URL(source.pathname, api));
  if (!original.ok || !original.body) return new Response('Not found', { status: 404 });

  // Both formats keep see-through backgrounds, which the cut-out pieces need.
  const format = request.headers.get('Accept')?.includes('image/webp') ? 'image/webp' : 'image/png';
  const quality = Number(params.get('q')) === 85 ? 85 : 75;
  const picture = await env.IMAGES.input(original.body).transform({ width, fit: 'scale-down' }).output({ format, quality });
  const response = picture.response();
  const headers = new Headers(response.headers);
  // An upload gets a new address when it is replaced, so it can be kept for long.
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('Vary', 'Accept');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(response.body, { status: response.status, headers });
}

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    const source = uploadedPicture(url);
    const render = (asked) => site.fetch(asked, env, ctx);
    if (url.pathname === '/_next/image' && request.method === 'GET') {
      return picture(request, env, ctx, url, () => (source ? resize(request, env, source, url.searchParams) : render(request)));
    }
    const address = pageAddress(request);
    return address ? page(request, env, ctx, address, render) : render(request);
  },
};
