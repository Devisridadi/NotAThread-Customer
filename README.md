# web

Landing page and customer pages. Runs on http://localhost:3000.

```powershell
npm install
npm run dev
npm run typecheck
npm run lint:boundaries
npm test
npm run build
npm run sync            # copy shared types and ARCHITECTURE.md from ../backend
```

Signing in, accounts and addresses need the API and worker from `../backend` (see its README). Public
pages work without them.

## Sign-in and private pages

- `/home` and everything under it, `/cart`, `/checkout`, `/account`, `/custom-orders` and `/bulk-orders`
  need a signed-in customer. `src/proxy.ts` asks the API on each request, the customer layout checks
  again, and the API checks every call. Everything else, including `/your-cart`, is open.
- After signing in, the visitor returns to the page they asked for. Only addresses on this site are
  accepted.
- **While building:** `CUSTOMER_SKIP_LOGIN=true` in `.env.local` opens the private pages without signing
  in. It is off by default and works only with `npm run dev`; a built or deployed site ignores it. A
  signed-out visitor then sees sample account details.

## Structure

```text
src/
  app/            routing only: (public), (auth), (customer)
  modules/        feature code, one folder per module
  shared/         layout, ui, lib
  contracts/      copy from backend, do not edit here
public/images/brand/  logo
public/images/photos/ product and studio photos
public/images/hero/   hero images and videos
```

## Hero sections

| Hero | File |
|---|---|
| Landing (`/`) | `src/modules/content/components/public/hero/hero-section.tsx` |
| Customer home (`/home`) | `src/modules/content/components/portal/hero/home-hero.tsx` |

Text and buttons for both come from `src/modules/content/services/content.service.ts`.
Keep any extra hero parts in the same `hero` folder.

## Deploy to Vercel

1. In Vercel, add a new project and import this repository. Keep the detected Next.js settings.
2. Deploy. No environment variable is required for a preview of the public pages. Signing in, and so every
   customer page, needs the backend and `API_INTERNAL_URL`.

| Variable | When to set it |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | after connecting a custom domain, for example `https://example.com` |
| `API_INTERNAL_URL` | after the backend is deployed, its `https://` address |
| `ALLOW_INDEXING` | `true` only at public launch; until then search engines are blocked |

Redeploy after changing any variable. Node version (22.x) and region (Mumbai, `bom1`) come from the repository.

## Current limits

Accounts, profile and addresses are real. Products, cart, orders, requests, reviews, notifications and
offers are still sample data. Tests cover sign-in protection and the API client; screens are checked in a
browser. No ESLint yet.
