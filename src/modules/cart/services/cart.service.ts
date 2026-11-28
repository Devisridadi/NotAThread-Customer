import type { Paise, Uuid } from '@nat/contracts/entities';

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

/** Problems the API reports with items already in the cart. */
export interface CartIssues {
  unavailableVariantIds: Uuid[];
  /** The earlier unit price of items whose price has changed, by variant id. */
  previousPricePaise: Record<Uuid, Paise>;
}

/** `sample` shows made-up problems in the preview (`/cart?sample=issues`). */
export async function getCartIssues(sample: string | null): Promise<CartIssues> {
  if (sample !== 'issues') return { unavailableVariantIds: [], previousPricePaise: {} };
  return {
    unavailableVariantIds: ['var-heirloom-occasion-gift-hamper'],
    previousPricePaise: { 'var-vow-botanical-wedding-rug': 699900 },
  };
}
