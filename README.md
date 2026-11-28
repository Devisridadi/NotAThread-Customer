# web

Landing page and customer pages. Runs on http://localhost:3000.

```powershell
npm install
npm run dev
npm run typecheck
npm run lint:boundaries
npm run sync            # copy shared types and ARCHITECTURE.md from ../backend
```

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

## Current limits

Sample data only (names, prices, offers and reviews), no sign-in or route protection, no automated tests or ESLint.
