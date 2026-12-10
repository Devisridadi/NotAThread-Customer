import type { CollectionWithSubcategories, ProductDetail, ProductFacets } from '@nat/contracts/catalog';
import type { Collection, Product, Subcategory, Uuid } from '@nat/contracts/entities';
import type { Pagination } from '@nat/contracts/envelope';
import { shopPaths } from '@nat/contracts/paths';
import { publicGet } from '@/shared/lib/public-api';
import { BUILT_IN_COLLECTIONS } from './built-in-collections';
import { BUILT_IN_FEATURED } from './built-in-products';

/*
 * Reads the shop from the API. Every function returns an empty answer when the backend cannot be
 * reached, so public pages still load (and say there is nothing to show yet). Collections and
 * featured pieces are the exception: built-in samples stand in when the backend cannot be reached or
 * the shop has none yet (owner's choice, 10 December 2026), so the landing page keeps them. The
 * first real collection or featured piece added in the admin replaces the samples.
 */

const query = (values: Record<string, string | number | undefined>) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value !== undefined && value !== '') params.set(key, String(value));
  const text = params.toString();
  return text ? `?${text}` : '';
};

/** True for a built-in sample (collection or piece), which the backend does not know and cannot be ordered. */
export function isSample(item: { id: string }): boolean {
  return item.id.startsWith('built-in-');
}

async function collectionsWithSubs(): Promise<CollectionWithSubcategories[]> {
  const found = (await publicGet<CollectionWithSubcategories[]>(shopPaths.collections))?.data;
  return found && found.length > 0 ? found : BUILT_IN_COLLECTIONS;
}

export async function getCollections(): Promise<Collection[]> {
  return (await collectionsWithSubs()).map(({ subcategories: _subcategories, ...collection }) => collection);
}

/** The visible subcollections, in the order of the admin. */
export async function getSubcategories(): Promise<Subcategory[]> {
  return (await collectionsWithSubs()).flatMap((collection) => collection.subcategories);
}

interface ProductPage {
  items: Product[];
  facets: ProductFacets;
}

const MAX_PAGE = 100;

/** Walks the pages until everything that matches has been read (a few hundred pieces at most, D21). */
async function allProducts(params: Record<string, string | number | undefined> = {}): Promise<Product[]> {
  const found: Product[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const answer = await publicGet<ProductPage>(`${shopPaths.products}${query({ ...params, page, pageSize: MAX_PAGE })}`);
    if (!answer) break;
    found.push(...answer.data.items);
    if (!answer.pagination || page >= answer.pagination.totalPages) break;
  }
  return found;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const search = { featured: 'true', sort: 'featured' };
  if (!(await searchProducts(search)).reachable) return BUILT_IN_FEATURED;
  const found = await allProducts(search);
  return found.length > 0 ? found : BUILT_IN_FEATURED;
}

/** Every published product, featured pieces first. */
export async function getProducts(): Promise<Product[]> {
  return allProducts({ sort: 'featured' });
}

export interface ProductSearch {
  q?: string;
  collection?: string;
  subcategory?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  availability?: 'in_stock';
  minRating?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface ProductSearchResult {
  items: Product[];
  facets: ProductFacets | null;
  pagination: Pagination | null;
  /** False when the backend could not be reached, so the page can say so. */
  reachable: boolean;
}

/** One page of a filtered, sorted search, as the API works it out. */
export async function searchProducts(search: ProductSearch): Promise<ProductSearchResult> {
  const answer = await publicGet<ProductPage>(`${shopPaths.products}${query({ ...search })}`);
  if (!answer) return { items: [], facets: null, pagination: null, reachable: false };
  return { items: answer.data.items, facets: answer.data.facets, pagination: answer.pagination, reachable: true };
}

/** A published product, its collection and the other published pieces in that collection. */
export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  return (await publicGet<ProductDetail>(shopPaths.product(slug)))?.data ?? null;
}

/** The newest published pieces that have a picture, newest first. */
export async function getNewProducts(): Promise<Product[]> {
  const answer = await searchProducts({ sort: 'newest', pageSize: 12 });
  return answer.items.filter((item) => item.images.length > 0).slice(0, 4);
}

/** A visible collection with its published pieces that have a picture. */
export async function getCollectionBySlug(slug: string): Promise<{ collection: Collection; products: Product[] } | null> {
  const found = (await collectionsWithSubs()).find((item) => item.slug === slug);
  if (!found) return null;
  const { subcategories: _subcategories, ...collection } = found;
  const products = (await allProducts({ collection: slug })).filter((item) => item.images.length > 0);
  return { collection, products };
}

/** Published products with these ids, in the order given. */
export async function getProductsByIds(ids: Uuid[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const found = await allProducts({ ids: ids.slice(0, 50).join(',') });
  return ids.flatMap((id) => found.filter((item) => item.id === id));
}
