import type { Collection, Product, Subcategory } from '@nat/contracts/entities';
import Image from 'next/image';
import { isCutout } from '@/shared/lib/photos';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { PlaceholderArt } from '@/shared/ui/placeholder-art';
import { TYPE_LABELS } from '../public/product-card';
import { shopRoutes, type Audience } from '../shop-routes';
import { ProductBuyBox } from './product-buy-box';

interface ProductViewProps {
  product: Product;
  collection: Collection | null;
  subcategory: Subcategory | null;
  /** Where the piece can be delivered, in words. */
  serviceAreas: string[];
  audience?: Audience;
  /** True when the signed-in customer already saved this piece. */
  saved?: boolean;
  whatsapp?: string | null;
}

/** One product: its pictures, description, price and choices. Needs a `@container` parent. */
export function ProductView({ product, collection, subcategory, serviceAreas, audience = 'customer', saved = false, whatsapp = null }: ProductViewProps) {
  const links = shopRoutes(audience);

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Shop', href: links.list() },
          ...(collection ? [{ label: collection.name, href: links.collections.detail(collection.slug) }] : []),
          ...(collection && subcategory
            ? [{ label: subcategory.name, href: links.collections.subcategory(collection.slug, subcategory.slug) }]
            : []),
        ]}
      />
      <div className="grid items-start gap-6 @3xl:grid-cols-2 @5xl:gap-10">
        <ul aria-label="Pictures" className="grid gap-3 @3xl:sticky @3xl:top-24">
          {(product.images.length > 0 ? product.images : [null]).map((image, index) => (
            <li
              key={image?.id ?? 'placeholder'}
              className="relative aspect-square max-h-[calc(100dvh-8rem)] w-full overflow-hidden rounded-3xl border border-border bg-surface"
            >
              {image ? (
                <span className={`absolute ${isCutout(image) ? 'inset-[8%]' : 'inset-4 overflow-hidden rounded-2xl'}`}>
                  <Image
                    src={image.url}
                    alt={image.alt ?? product.name}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    loading={index === 0 ? 'eager' : undefined}
                    className={isCutout(image) ? 'object-contain' : 'object-cover'}
                  />
                </span>
              ) : (
                <PlaceholderArt tone={0} className="absolute inset-0" />
              )}
            </li>
          ))}
        </ul>

        <div className="space-y-5">
          <div>
            <h1 className="text-4xl font-semibold text-brand @5xl:text-5xl">{product.name}</h1>
            <p className="mt-3">
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-text-muted">
                {TYPE_LABELS[product.fulfilmentType]}
              </span>
            </p>
            <p className="mt-4 max-w-[65ch] text-text-muted">{product.description}</p>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
            <ProductBuyBox product={product} audience={audience} saved={saved} whatsapp={whatsapp} />
          </div>
          {serviceAreas.length > 0 && (
            <p className="text-sm text-text-muted">Local delivery in {serviceAreas.join(' and ')}. We also deliver worldwide.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 22 ---
// export function ProductView({ product, collection, subcategory, serviceAreas, audience = 'customer', saved = false }: ProductViewProps) {

// --- was at line 72 ---
//             <ProductBuyBox product={product} audience={audience} saved={saved} />
