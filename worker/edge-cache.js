/**
 * Keeps finished pages and resized pictures at the Cloudflare location nearest the visitor, so they do
 * not wait for the backend. Uses the Cache API, which is free and has no daily limit.
 *
 * Pages: a copy is sent at once; when it is over a minute old a new one is made afterwards for the next
 * visitor. Every page kept here is the same for everyone: the cart lives in the browser and orders are
 * taken on WhatsApp. A new deploy starts empty, because old pages point at files that are gone.
 */
const FRESH_MS = 60_000;
/** The oldest page a visitor can be sent, in seconds. */
const PAGE_KEEP = 12 * 60 * 60;
const PICTURE_KEEP = 30 * 24 * 60 * 60;

const PAGES = [/^\/$/, /^\/products(\/[^/]+)?$/, /^\/collections\/[^/]+$/, /^\/(contact|privacy|terms)$/, /^\/whatsapp\/(custom|bulk)$/];
/** Added to links by social apps and adverts. They change nothing on the page. */
const TRACKING = /^(utm_.*|fbclid|gclid|gbraid|wbraid|igsh|igshid|mc_eid|ref|t)$/;
/** What the app's own page requests differ by. All of it is part of the key, so answers never mix. */
const APP_HEADERS = [
  'RSC', 'Next-Router-State-Tree', 'Next-Router-Prefetch', 'Next-Router-Segment-Prefetch', 'Next-Url',
  'X-Vinext-Interception-Context', 'X-Vinext-Interception-Id', 'X-Vinext-Mounted-Slots',
  'X-Vinext-Rsc-Render-Mode', 'X-Vinext-Rsc-State-Fingerprint',
];

const STORED = 'X-Edge-Stored';
const VARY = 'X-Edge-Vary';

async function digest(text) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function keyFor(kind, url, version, extra) {
  return new Request(`${url.origin}/__edge/${kind}/${await digest([version, url.pathname, url.search, ...extra].join('\n'))}`);
}

/** The page address without tracking extras, or null when the request must not be kept. */
export function pageAddress(request) {
  if (request.method !== 'GET' || /nat_(admin_)?session=/.test(request.headers.get('Cookie') ?? '')) return null;
  const url = new URL(request.url);
  if (!PAGES.some((page) => page.test(url.pathname))) return null;
  for (const name of [...url.searchParams.keys()]) if (TRACKING.test(name)) url.searchParams.delete(name);
  // The order form reads its choice in the browser, so one copy serves every choice.
  if (url.pathname.startsWith('/whatsapp/')) url.searchParams.delete('for');
  return url;
}

/** Only a complete page made while the backend was up is worth keeping. */
async function keepPage(cache, key, response, env) {
  const type = response.headers.get('Content-Type') ?? '';
  const usable = response.status === 200 && !response.headers.has('Set-Cookie') && /^text\/(html|x-component)/.test(type);
  if (!usable) return void (await response.body?.cancel());
  const ready = await fetch(new URL('/api/v1/health', env.API_INTERNAL_URL || 'http://localhost:4000'), { signal: AbortSignal.timeout(5000) })
    .then((answer) => answer.ok)
    .catch(() => false);
  if (!ready) return void (await response.body?.cancel());
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', `public, max-age=${PAGE_KEEP}`);
  headers.set(STORED, String(Date.now()));
  headers.set(VARY, headers.get('Vary') ?? '');
  headers.delete('Vary');
  await cache.put(key, new Response(response.body, { status: 200, headers }));
}

function toVisitor(response, state) {
  const headers = new Headers(response.headers);
  // The browser asks each time, so a change in the shop is never hidden by its own copy.
  if (state !== 'BYPASS') headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  const vary = headers.get(VARY);
  if (vary) headers.set('Vary', vary);
  headers.delete(VARY);
  headers.delete(STORED);
  headers.set('X-Edge-Cache', state);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** Sends the kept page if there is one, and otherwise makes it and keeps it. */
export async function page(request, env, ctx, url, render) {
  const cache = caches.default;
  const version = env.CF_VERSION_METADATA?.id ?? 'local';
  const key = await keyFor('page', url, version, APP_HEADERS.map((name) => request.headers.get(name) ?? ''));
  const clean = new Request(url, request);
  const kept = await cache.match(key);
  if (kept) {
    const old = Date.now() - Number(kept.headers.get(STORED)) > FRESH_MS;
    if (old) ctx.waitUntil(render(clean).then((made) => keepPage(cache, key, made, env)).catch(() => {}));
    return toVisitor(kept, old ? 'STALE' : 'HIT');
  }
  const made = await render(clean);
  if (made.status !== 200 || !made.body) return made;
  const [now, later] = made.body.tee();
  ctx.waitUntil(keepPage(cache, key, new Response(later, made), env).catch(() => {}));
  return toVisitor(new Response(now, made), 'MISS');
}

/** A resized picture. Its address changes when the picture does, so it can be kept for long. */
export async function picture(request, env, ctx, url, resize) {
  const accept = request.headers.get('Accept') ?? '';
  const format = accept.includes('image/avif') ? 'avif' : accept.includes('image/webp') ? 'webp' : 'other';
  const cache = caches.default;
  const key = await keyFor('picture', url, env.CF_VERSION_METADATA?.id ?? 'local', [format]);
  const kept = await cache.match(key);
  if (kept) {
    const response = new Response(kept.body, kept);
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    response.headers.set('Vary', 'Accept');
    response.headers.set('X-Edge-Cache', 'HIT');
    return response;
  }
  const made = await resize();
  if (made.status !== 200 || !made.body || made.headers.has('Set-Cookie')) return made;
  const copy = new Response(made.clone().body, made);
  copy.headers.set('Cache-Control', `public, max-age=${PICTURE_KEEP}`);
  copy.headers.delete('Vary');
  ctx.waitUntil(cache.put(key, copy).catch(() => {}));
  return made;
}
