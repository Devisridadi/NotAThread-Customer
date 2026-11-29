'use client';

import type { Collection, Product, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { Search } from 'lucide-react';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { TYPE_LABELS } from '../public/product-card';
import type { Audience } from '../shop-routes';
import { HomeProductGrid } from './home-product-grid';
import {
  CONTROL,
  Control,
  inPriceRange,
  PRICE_OPTIONS,
  Select,
  SORT_OPTIONS,
  sortProducts,
  type Sort,
} from './shop-sorting';
import { useRemembered } from './use-remembered';

interface Filters {
  search: string;
  collection: string;
  type: string;
  price: string;
  size: string;
  rating: string;
  inStock: boolean;
  sort: Sort;
}

const NO_FILTERS: Filters = {
  search: '',
  collection: '',
  type: '',
  price: '',
  size: '',
  rating: '',
  inStock: false,
  sort: 'featured',
};

function matches(product: Product, filters: Filters, collectionName: string): boolean {
  const words = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = `${product.name} ${product.description} ${collectionName}`.toLowerCase();
  if (!words.every((word) => text.includes(word))) return false;
  if (filters.collection && product.collectionId !== filters.collection) return false;
  if (filters.type && product.fulfilmentType !== filters.type) return false;
  if (!inPriceRange(product, filters.price)) return false;
  if (filters.size && !product.variants.some((variant) => variant.size === filters.size)) return false;
  if (filters.rating && (product.ratingAverage ?? 0) < Number(filters.rating)) return false;
  if (filters.inStock && !product.variants.some((variant) => variant.inStock)) return false;
  return true;
}

interface ShopViewProps {
  products: Product[];
  collections: Collection[];
  /** The newest pieces, newest first. They get a "New" tag and lead the "Newest" order. */
  newIds: Uuid[];
  audience?: Audience;
}

/** The shop: search, filters, sorting and the product cards. */
export function ShopView({ products, collections, newIds, audience = 'customer' }: ShopViewProps) {
  const [filters, setFilters] = useRemembered<Filters>('nat-shop-filters', NO_FILTERS);
  const change = (next: Partial<Filters>) => setFilters({ ...filters, ...next });

  // A filter is offered only when some product can match it.
  const types = (Object.keys(TYPE_LABELS) as FulfilmentType[]).filter((type) =>
    products.some((item) => item.fulfilmentType === type),
  );
  const sizes = [...new Set(products.flatMap((item) => item.variants.flatMap((variant) => variant.size ?? [])))];
  const rated = products.some((item) => item.ratingAverage !== null);

  const collectionName = (id: Uuid) => collections.find((item) => item.id === id)?.name ?? '';

  const shown = sortProducts(
    products.filter((product) => matches(product, filters, collectionName(product.collectionId))),
    filters.sort,
    newIds,
  );

  const filtered = (Object.keys(NO_FILTERS) as (keyof Filters)[]).some(
    (key) => key !== 'sort' && filters[key] !== NO_FILTERS[key],
  );
  const clear = () => setFilters({ ...NO_FILTERS, sort: filters.sort });

  return (
    <div className="space-y-5">
      <form
        role="search"
        aria-label="Find products"
        // Results change while typing, so there is nothing to submit.
        onSubmit={(event) => event.preventDefault()}
        className="space-y-3 rounded-3xl border border-border bg-surface p-4 sm:p-5"
      >
        <Control label="Search" hidden>
          {(id) => (
            <span className="relative block">
              <Search aria-hidden="true" className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
              <input
                id={id}
                type="search"
                value={filters.search}
                onChange={(event) => change({ search: event.target.value })}
                placeholder="Search the shop"
                className={`${CONTROL} pl-11 pr-4`}
              />
            </span>
          )}
        </Control>

        <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
          <Select
            label="Collection"
            value={filters.collection}
            onChange={(collection) => change({ collection })}
            options={[
              { value: '', label: 'All' },
              ...collections.map((item) => ({ value: item.id, label: item.name })),
            ]}
          />
          <Select
            label="Type"
            value={filters.type}
            onChange={(type) => change({ type })}
            options={[{ value: '', label: 'All' }, ...types.map((type) => ({ value: type, label: TYPE_LABELS[type] }))]}
          />
          <Select
            label="Price"
            value={filters.price}
            onChange={(price) => change({ price })}
            options={PRICE_OPTIONS}
          />
          {sizes.length > 0 && (
            <Select
              label="Size"
              value={filters.size}
              onChange={(size) => change({ size })}
              options={[{ value: '', label: 'Any' }, ...sizes.map((size) => ({ value: size, label: size }))]}
            />
          )}
          {rated && (
            <Select
              label="Rating"
              value={filters.rating}
              onChange={(rating) => change({ rating })}
              options={[
                { value: '', label: 'Any' },
                { value: '4', label: '4 stars and up' },
                { value: '3', label: '3 stars and up' },
              ]}
            />
          )}
          <Select
            label="Sort by"
            value={filters.sort}
            onChange={(sort) => change({ sort: sort as Sort })}
            options={SORT_OPTIONS}
          />
        </div>

        <label className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(event) => change({ inStock: event.target.checked })}
            className="size-5 accent-brand"
          />
          Only pieces in stock
        </label>
      </form>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-text-muted">
          {shown.length === 1 ? '1 piece' : `${shown.length} pieces`}
        </p>
        {filtered && shown.length > 0 && (
          <button type="button" onClick={clear} className={buttonClass('outline')}>
            Clear filters
          </button>
        )}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={<Search className="size-6" />}
          title="Nothing matches"
          description="Try other words or remove a filter."
          action={
            <button type="button" onClick={clear} className={buttonClass()}>
              Clear filters
            </button>
          }
        />
      ) : (
        <HomeProductGrid products={shown} collections={collections} newIds={newIds} eagerCount={4} audience={audience} />
      )}
    </div>
  );
}
