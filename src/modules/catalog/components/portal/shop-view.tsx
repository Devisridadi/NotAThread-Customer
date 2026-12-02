'use client';

import type { Collection, Product, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { fetchProducts, PAGE_SIZE, type SearchPage } from '../../services/search-client';
import { TYPE_LABELS } from '../public/product-card';
import type { Audience } from '../shop-routes';
import { HomeProductGrid } from './home-product-grid';
import {
  API_SORT,
  CONTROL,
  Control,
  PRICE_OPTIONS,
  PRICE_RANGES,
  Select,
  SORT_OPTIONS,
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

interface ShopViewProps {
  /** The first page, read on the server. Later pages and every change of filter ask the API. */
  initial: SearchPage | null;
  collections: Collection[];
  /** The newest pieces, newest first. They get a "New" tag. */
  newIds: Uuid[];
  audience?: Audience;
}

/** The shop: search, filters, sorting and the product cards. The API does the work. */
export function ShopView({ initial, collections, newIds, audience = 'customer' }: ShopViewProps) {
  const [filters, setFilters] = useRemembered<Filters>('nat-shop-filters', NO_FILTERS);
  const change = (next: Partial<Filters>) => setFilters({ ...filters, ...next });
  const [page, setPage] = useState<SearchPage | null>(initial);
  const [items, setItems] = useState<Product[]>(initial?.items ?? []);
  const [state, setState] = useState<'ready' | 'loading' | 'error'>(initial ? 'ready' : 'error');
  const first = useRef(true);
  const key = JSON.stringify(filters);

  const request = (filter: Filters, pageNumber: number) => {
    const range = PRICE_RANGES.find((item) => item.key === filter.price);
    return {
      q: filter.search.trim(),
      collection: collections.find((item) => item.id === filter.collection)?.slug,
      type: filter.type,
      minPrice: range?.min,
      maxPrice: range && range.max < Number.MAX_SAFE_INTEGER ? range.max : undefined,
      size: filter.size,
      minRating: filter.rating,
      availability: filter.inStock ? 'in_stock' : undefined,
      sort: API_SORT[filter.sort],
      page: pageNumber,
      pageSize: PAGE_SIZE,
    };
  };

  // A new search whenever a filter changes (words typed are waited for a moment).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (key === JSON.stringify(NO_FILTERS) && initial) return;
    }
    const controller = new AbortController();
    setState('loading');
    const timer = window.setTimeout(async () => {
      const result = await fetchProducts(request(JSON.parse(key) as Filters, 1), controller.signal);
      if (controller.signal.aborted) return;
      if (!result) return setState('error');
      setPage(result);
      setItems(result.items);
      setState('ready');
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const more = async () => {
    if (!page) return;
    setState('loading');
    const result = await fetchProducts(request(filters, page.pagination.page + 1));
    if (!result) return setState('error');
    setPage(result);
    setItems((current) => [...current, ...result.items]);
    setState('ready');
  };

  // A filter is offered only when some product can match it.
  const types = (Object.keys(TYPE_LABELS) as FulfilmentType[]).filter((type) => !page?.facets || page.facets.types.includes(type) || filters.type === type);
  const sizes = page?.facets.sizes ?? [];
  const rated = page?.facets.hasRatings ?? false;
  const total = page?.pagination.totalItems ?? 0;
  const filtered = (Object.keys(NO_FILTERS) as (keyof Filters)[]).some((key2) => key2 !== 'sort' && filters[key2] !== NO_FILTERS[key2]);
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
            options={[{ value: '', label: 'All' }, ...collections.map((item) => ({ value: item.id, label: item.name }))]}
          />
          <Select
            label="Type"
            value={filters.type}
            onChange={(type) => change({ type })}
            options={[{ value: '', label: 'All' }, ...types.map((type) => ({ value: type, label: TYPE_LABELS[type] }))]}
          />
          <Select label="Price" value={filters.price} onChange={(price) => change({ price })} options={PRICE_OPTIONS} />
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
          <Select label="Sort by" value={filters.sort} onChange={(sort) => change({ sort: sort as Sort })} options={SORT_OPTIONS} />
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
          {state === 'error' ? '' : state === 'loading' && !page ? 'Looking…' : total === 1 ? '1 piece' : `${total} pieces`}
        </p>
        {filtered && items.length > 0 && (
          <button type="button" onClick={clear} className={buttonClass('outline')}>
            Clear filters
          </button>
        )}
      </div>

      {state === 'error' && items.length === 0 ? (
        <EmptyState
          icon={<Search className="size-6" />}
          title="The shop is not available right now"
          description="We could not load the pieces. Please try again in a moment."
          action={
            <button type="button" onClick={() => change({})} className={buttonClass()}>
              Try again
            </button>
          }
        />
      ) : items.length === 0 && state === 'ready' ? (
        <EmptyState
          icon={<Search className="size-6" />}
          title={filtered ? 'Nothing matches' : 'No pieces yet'}
          description={filtered ? 'Try other words or remove a filter.' : 'New pieces will appear here soon.'}
          action={
            filtered ? (
              <button type="button" onClick={clear} className={buttonClass()}>
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className={state === 'loading' ? 'opacity-60 transition-opacity' : ''} aria-busy={state === 'loading'}>
          <HomeProductGrid products={items} collections={collections} newIds={newIds} eagerCount={4} audience={audience} />
          {page && page.pagination.page < page.pagination.totalPages && (
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={more} disabled={state === 'loading'} className={buttonClass('outline')}>
                {state === 'loading' ? 'Loading…' : 'Show more pieces'}
              </button>
            </div>
          )}
          {state === 'error' && <p role="alert" className="mt-4 text-center text-sm text-danger">We could not load more. Please try again.</p>}
        </div>
      )}
    </div>
  );
}
