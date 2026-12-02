import type { Product, Uuid } from '@nat/contracts/entities';
import { useId, type ReactNode } from 'react';

/* Price ranges, sort orders and the drop-downs shared by the shop's pages. */

export const CONTROL =
  'min-h-12 w-full rounded-2xl border border-text-muted/50 bg-surface text-base text-text placeholder:text-text-muted/70';

export const PRICE_RANGES = [
  { key: 'low', label: 'Under ₹5,000', min: 0, max: 499_999 },
  { key: 'mid', label: '₹5,000 to ₹8,000', min: 500_000, max: 800_000 },
  { key: 'high', label: 'Over ₹8,000', min: 800_001, max: Number.MAX_SAFE_INTEGER },
] as const;

export const PRICE_OPTIONS = [
  { value: '', label: 'Any' },
  ...PRICE_RANGES.map((item) => ({ value: item.key, label: item.label })),
];

export type Sort = 'featured' | 'newest' | 'price-up' | 'price-down';

export const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-up', label: 'Price: low to high' },
  { value: 'price-down', label: 'Price: high to low' },
];

/** The lowest price, or null for a piece that is priced by quotation. */
function lowestPrice(product: Product): number | null {
  if (product.fulfilmentType === 'quotation_only' || product.variants.length === 0) return null;
  return Math.min(...product.variants.map((variant) => variant.pricePaise));
}

/** True when no range is chosen, or the price is inside it. Pieces without a price are in no range. */
export function inPriceRange(product: Product, key: string): boolean {
  const range = PRICE_RANGES.find((item) => item.key === key);
  if (!range) return true;
  const price = lowestPrice(product);
  return price !== null && price >= range.min && price <= range.max;
}

/** A sorted copy. `newIds` lists the newest pieces, newest first. */
export function sortProducts(products: Product[], sort: Sort, newIds: Uuid[]): Product[] {
  const newest = (id: Uuid) => (newIds.includes(id) ? newIds.indexOf(id) : newIds.length);

  return [...products].sort((a, b) => {
    if (sort === 'newest') return newest(a.id) - newest(b.id);
    if (sort !== 'price-up' && sort !== 'price-down') return 0;
    const first = lowestPrice(a);
    const second = lowestPrice(b);
    // Pieces without a price come last in both price orders.
    if (first === null || second === null) return Number(first === null) - Number(second === null);
    return sort === 'price-up' ? first - second : second - first;
  });
}

export function Control({ label, hidden = false, children }: { label: string; hidden?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={hidden ? 'sr-only' : 'mb-1.5 block text-sm font-semibold'}>
        {label}
      </label>
      {children(id)}
    </div>
  );
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}

export function Select({ label, value, onChange, options }: SelectProps) {
  return (
    <Control label={label}>
      {(id) => (
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={`${CONTROL} px-3 sm:px-4`}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Control>
  );
}

/** The API's name for each sort order. */
export const API_SORT: Record<Sort, string> = {
  featured: 'featured',
  newest: 'newest',
  'price-up': 'price_asc',
  'price-down': 'price_desc',
};
