import type { Collection, Product } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush } from 'lucide-react';
import Link from 'next/link';
import { BackLink } from '@/shared/ui/back-link';
import { ButtonLink } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Media } from '@/shared/ui/media';
import { priceLabel } from './product-card';

interface CollectionViewProps {
  collection: Collection;
  products: Product[];
  /** Every visible collection, for moving between them. */
  collections: Collection[];
  /** Collection addresses differ between the public site and the customer pages. */
  hrefFor: (slug: string) => string;
  back: { href: string; label: string };
}

/** The inside of one collection. Columns follow the room available, so it needs a `@container` parent. */
export function CollectionView({ collection, products, collections, hrefFor, back }: CollectionViewProps) {
  const request = (
    <ButtonLink href={routes.customOrders.new()}>
      <Brush aria-hidden="true" className="size-4" />
      Request a custom piece
    </ButtonLink>
  );

  return (
    <div className="space-y-8">
      <div>
        <BackLink href={back.href} label={back.label} />
        <div className="flex flex-col items-start gap-4 @2xl:flex-row @2xl:items-end @2xl:justify-between">
          <div>
            <h1 className="text-4xl font-semibold text-brand">{collection.name}</h1>
            {collection.description && <p className="mt-2 max-w-xl text-text-muted">{collection.description}</p>}
          </div>
          {products.length > 0 && request}
        </div>
      </div>

      <nav aria-label="Collections">
        <ul className="flex flex-wrap gap-2">
          {collections.map((item) => {
            const current = item.id === collection.id;
            return (
              <li key={item.id}>
                <Link
                  href={hrefFor(item.slug)}
                  aria-current={current ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
                    current ? 'border-brand bg-brand text-brand-contrast' : 'border-border bg-surface hover:border-brand'
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {products.length === 0 ? (
        <EmptyState
          icon={<Brush className="size-6" />}
          title="No pieces here yet"
          description="Tell us what you have in mind and we will send you a quotation."
          action={request}
        />
      ) : (
        <ul aria-label={`Pieces in ${collection.name}`} className="grid gap-5 @lg:grid-cols-2 @4xl:grid-cols-3">
          {products.map((product, index) => (
            <li
              key={product.id}
              className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand"
            >
              <Media
                image={product.images[0] ?? null}
                tone={index}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] w-full"
                eager={index < 3}
              />
              <div className="flex flex-1 flex-col gap-1 p-5">
                <h2 className="text-2xl font-semibold text-brand">
                  {/* The link covers the whole card. */}
                  <Link href={routes.products.detail(product.slug)} className="after:absolute after:inset-0 after:content-['']">
                    {product.name}
                  </Link>
                </h2>
                <p className="mt-auto text-sm font-semibold">{priceLabel(product)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 6 ---
// import { buttonClass } from '@/shared/ui/button-link';

// --- was at line 9 ---
// import { SignInPrompt } from '@/shared/ui/sign-in-prompt';

// --- was at line 25 ---
//     <SignInPrompt
//       className={buttonClass()}
//       title="Sign in to request a piece"
//       description="We send your quotation to your account, where you accept or reject it."
//       next={routes.customOrders.new()}
//     >

// --- was at line 33 ---
//     </SignInPrompt>
