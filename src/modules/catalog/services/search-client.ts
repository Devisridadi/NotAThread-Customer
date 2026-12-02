/** Product search from the browser: the same API the server pages use, asked again as the filters change. */
import { API_PREFIX } from '@nat/contracts/auth';
import type { ProductFacets } from '@nat/contracts/catalog';
import type { Product } from '@nat/contracts/entities';
import type { Pagination } from '@nat/contracts/envelope';
import { shopPaths } from '@nat/contracts/paths';

export interface SearchPage {
  items: Product[];
  facets: ProductFacets;
  pagination: Pagination;
}

export const PAGE_SIZE = 12;

/** Returns null when the shop cannot be reached or the answer is not usable. */
export async function fetchProducts(params: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<SearchPage | null> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') query.set(key, String(value));
  try {
    const response = await fetch(`${API_PREFIX}${shopPaths.products}?${query}`, { headers: { Accept: 'application/json' }, signal });
    if (!response.ok) return null;
    const body = (await response.json()) as { data: { items: Product[]; facets: ProductFacets }; meta: { pagination: Pagination } };
    return { items: body.data.items, facets: body.data.facets, pagination: body.meta.pagination };
  } catch {
    return null;
  }
}
