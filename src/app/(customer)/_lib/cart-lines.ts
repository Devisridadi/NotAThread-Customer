import type { FileRef, OrderItem, Uuid } from '@nat/contracts/entities';
import { getCartEntries, type CartLine } from '@/modules/cart';
import { getProductsByIds } from '@/modules/catalog';

/** The cart with product details. Once the API exists, GET /cart returns this joined. */
export async function getCartLines(): Promise<CartLine[]> {
  const entries = await getCartEntries();
  const products = await getProductsByIds(entries.map((entry) => entry.productId));

  return entries.flatMap((entry) => {
    const product = products.find((candidate) => candidate.id === entry.productId);
    const variant = product?.variants.find((candidate) => candidate.id === entry.variantId);
    if (!product || !variant) return [];

    const item: OrderItem = {
      id: `line-${variant.id}`,
      productId: product.id,
      variantId: variant.id,
      nameSnapshot: product.name,
      variantSnapshot: null,
      unitPricePaise: variant.pricePaise,
      quantity: entry.quantity,
      lineTotalPaise: variant.pricePaise * entry.quantity,
      customisation: null,
    };
    return [
      {
        item,
        slug: product.slug,
        image: product.images[0] ?? null,
        madeToOrder: product.fulfilmentType === 'made_to_order',
      },
    ];
  });
}

/** First picture of each product, by product id. */
export async function getProductImages(ids: Uuid[]): Promise<Record<Uuid, FileRef>> {
  const products = await getProductsByIds([...new Set(ids)]);
  return Object.fromEntries(products.flatMap((product) => (product.images[0] ? [[product.id, product.images[0]]] : [])));
}
