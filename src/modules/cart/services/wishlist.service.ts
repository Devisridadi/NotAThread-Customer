import type { Uuid } from '@nat/contracts/entities';

/* SAMPLE DATA. Replace with a call to GET /wishlist/items once the API exists. */
const WISHLIST: Uuid[] = [
  'prd-vow-botanical-wedding-rug',
  'prd-golden-soul-pet-portrait',
  'prd-heirloom-occasion-gift-hamper',
];

export async function getWishlistProductIds(): Promise<Uuid[]> {
  return WISHLIST;
}
