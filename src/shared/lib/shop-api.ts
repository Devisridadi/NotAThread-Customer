import type { Paise, Uuid } from '@nat/contracts/entities';

/* SAMPLE DATA. Replace with a call to GET /cart once the API exists. */

export interface CartEntry {
  productId: Uuid;
  variantId: Uuid;
  quantity: number;
}

const CART: CartEntry[] = [
  { productId: 'prd-couple-monogram-wedding-piece', variantId: 'var-couple-monogram-wedding-piece', quantity: 1 },
  { productId: 'prd-panda-spectacle-holder', variantId: 'var-panda-spectacle-holder', quantity: 2 },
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
    unavailableVariantIds: ['var-panda-spectacle-holder'],
    previousPricePaise: { 'var-couple-monogram-wedding-piece': 699900 },
  };
}
