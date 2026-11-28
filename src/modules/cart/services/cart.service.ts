import type { Uuid } from '@nat/contracts/entities';

/* SAMPLE DATA. Replace with a call to GET /cart once the API exists. */

export interface CartEntry {
  productId: Uuid;
  variantId: Uuid;
  quantity: number;
}

const CART: CartEntry[] = [
  { productId: 'prd-vow-botanical-wedding-rug', variantId: 'var-vow-botanical-wedding-rug', quantity: 1 },
  { productId: 'prd-heirloom-occasion-gift-hamper', variantId: 'var-heirloom-occasion-gift-hamper', quantity: 2 },
];

export async function getCartEntries(): Promise<CartEntry[]> {
  return CART;
}
