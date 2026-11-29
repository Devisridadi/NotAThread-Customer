import type { Collection, Product } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Image from 'next/image';
import Link from 'next/link';
import { isCutout } from '@/shared/lib/photos';
import { BackLink } from '@/shared/ui/back-link';
import { PlaceholderArt } from '@/shared/ui/placeholder-art';
import { TYPE_LABELS } from '../public/product-card';
import { ProductBuyBox } from './product-buy-box';

interface ProductViewProps {
  product: Product;
  collection: Collection | null;
  /** Where the piece can be delivered, in words. */
  serviceAreas: string[];
}

/** One product: its pictures, description, price and choices. Needs a `@container` parent. */
export function ProductView({ product, collection, serviceAreas }: ProductViewProps) {
  return (
    <div>
      <BackLink href={routes.customerProducts.list()} label="Shop" />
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
            {collection && (
              <Link
                href={routes.customerCollections.detail(collection.slug)}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
              >
                {collection.name}
              </Link>
            )}
            <h1 className="text-4xl font-semibold text-brand @5xl:text-5xl">{product.name}</h1>
            <p className="mt-3">
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-text-muted">
                {TYPE_LABELS[product.fulfilmentType]}
              </span>
            </p>
            <p className="mt-4 max-w-[65ch] text-text-muted">{product.description}</p>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
            <ProductBuyBox product={product} />
          </div>
          {serviceAreas.length > 0 && (
            <p className="text-sm text-text-muted">We deliver in {serviceAreas.join(' and ')}.</p>
          )}
        </div>
      </div>
    </div>
  );
}
