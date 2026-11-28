import type { Uuid } from '@nat/contracts/entities';

/* SAMPLE DATA. Replace with a call to GET /wishlist/items once the API exists. */
const WISHLIST: Uuid[] = [
  'prd-couple-monogram-wedding-piece',
  'prd-golden-soul-pet-portrait',
  'prd-panda-spectacle-holder',
];

export async function getWishlistProductIds(): Promise<Uuid[]> {
  return WISHLIST;
}
