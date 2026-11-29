import type { Collection, Product, Uuid } from '@nat/contracts/entities';
import Link from 'next/link';
import { shopRoutes, type Audience } from '../shop-routes';
import { HomeProductGrid } from './home-product-grid';

interface HomeProductsProps {
  /** Makes the heading id unique when the page has more than one of these sections. */
  id: string;
  title: string;
  /** A short line under the title, for example that the data is a sample. */
  note?: string;
  products: Product[];
  collections: Collection[];
  /** Products that get a "New" tag. */
  newIds?: Uuid[];
  /** Show the product type filters. */
  filters?: boolean;
  /** How many pictures to load at once, for a section near the top of the page. */
  eagerCount?: number;
  audience?: Audience;
}

/** A titled set of product cards for the customer home page. */
export function HomeProducts({
  id,
  title,
  note,
  products,
  collections,
  newIds = [],
  filters = false,
  eagerCount,
  audience = 'customer',
}: HomeProductsProps) {
  if (products.length === 0) return null;
  const titleId = `${id}-title`;

  return (
    <section aria-labelledby={titleId} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <h2 id={titleId} className="text-3xl font-semibold text-brand sm:text-4xl">
            {title}
          </h2>
          {note && <p className="mt-1 text-sm text-text-muted">{note}</p>}
        </div>
        <Link
          href={shopRoutes(audience).list()}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
        >
          View all<span className="sr-only"> products</span>
        </Link>
      </div>
      <HomeProductGrid
        products={products}
        collections={collections}
        newIds={newIds}
        filters={filters}
        eagerCount={eagerCount}
        audience={audience}
      />
    </section>
  );
}
