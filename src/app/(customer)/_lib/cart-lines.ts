import type { FileRef, Uuid } from '@nat/contracts/entities';
import { getProductsByIds } from '@/modules/catalog';

/** First picture of each product, by product id. */
export async function getProductImages(ids: (Uuid | null)[]): Promise<Record<Uuid, FileRef>> {
  const products = await getProductsByIds([...new Set(ids.filter((id): id is Uuid => id !== null))]);
  return Object.fromEntries(products.flatMap((product) => (product.images[0] ? [[product.id, product.images[0]]] : [])));
}

/** The first value of a query parameter. */
export const firstParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? null;

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
