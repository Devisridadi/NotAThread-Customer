import type { FeaturedReview } from '@nat/contracts/content/landing';
import type { Review } from '@nat/contracts/entities';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA, not real customer feedback. Replace with approved, admin-featured reviews
 * from the API before any public launch. The names say "Sample customer" on purpose.
 */
const SAMPLES: [string, FeaturedReview['rating'], string, FeaturedReview['image']][] = [
  ['Biscuit Rug', 5, 'The rug looks exactly like the biscuit, right down to the little holes. Soft underfoot and the colours have not faded.', cutout('rug-biscuit', 'Biscuit Rug')],
  ['Golden Soul Pet Portrait', 5, 'They tufted our dog from three phone photos and caught his face perfectly. It hangs above the sofa now.', photo('pet-portrait', 896, 1200, 'Golden Soul Pet Portrait')],
  ['Couple Monogram Piece', 5, 'Ordered for our wedding stage and kept it for the living room after. Guests kept asking where it came from.', cutout('wedding-monogram', 'Couple Monogram Piece')],
  ['Panda Spectacle Holder', 4, 'Cute and sturdy, and my glasses finally have a home. Took a few extra days but was worth the wait.', cutout('mini-panda-holder', 'Panda Spectacle Holder')],
  ['Framed Jersey Tribute', 5, 'A gift for my brother. The stitching on the number is so neat that he thought it was printed until he touched it.', cutout('frame-jersey-seven', 'Framed Jersey Tribute')],
  ['Bow Mirror Frame', 5, 'The bow is fluffy and the pink is exactly the shade I asked for. My dressing table looks so much better.', cutout('frame-bow-mirror', 'Bow Mirror Frame')],
  ['Game Controller Mats', 5, 'Bought a pair for the gaming desk. They do not slide around and the details on the buttons are lovely.', cutout('mini-game-pads', 'Game Controller Mats')],
  ['Web Hero Round Rug', 5, 'My son jumps onto it every morning. Thick, bright and it has survived a lot of juice already.', cutout('rug-web-hero', 'Web Hero Round Rug')],
  ['Custom wedding rug', 5, 'They sent sketches before starting and changed the colours twice without any fuss. Beautiful finish.', photo('wedding-rug', 1200, 896, 'Custom wedding rug')],
  ['Custom portrait', 4, 'A portrait of my grandparents for their anniversary. Everyone in the family cried a little.', photo('custom-portrait', 896, 1200, 'Custom portrait')],
];

const FEATURED: FeaturedReview[] = SAMPLES.map(([productName, rating, body, image], index) => ({
  id: `sample-review-${index + 1}`,
  userDisplayName: `Sample customer ${index + 1}`,
  productName,
  rating,
  body,
  image,
}));

export async function getFeaturedReviews(): Promise<FeaturedReview[]> {
  return FEATURED;
}

/* SAMPLE DATA. Replace with the customer's own reviews from the API. */
const MINE: Review[] = [
  {
    id: 'sample-my-review-1',
    userDisplayName: 'Sample Customer',
    productId: 'prd-panda-spectacle-holder',
    orderId: 'order-NAT-ORD-000104',
    rating: 4,
    body: 'Sample review that is waiting for approval.',
    images: [cutout('rug-web-hero', 'Photo attached to the review')],
    status: 'pending',
    createdAt: '2026-10-12T09:00:00Z',
  },
  {
    id: 'sample-my-review-2',
    userDisplayName: 'Sample Customer',
    productId: 'prd-biscuit-rug',
    orderId: 'order-NAT-ORD-000104',
    rating: 5,
    body: 'Sample review that is already published.',
    images: [],
    status: 'approved',
    createdAt: '2026-10-11T09:00:00Z',
  },
];

export async function getMyReviews(): Promise<Review[]> {
  return MINE;
}

/** Approved reviews of one product. SAMPLE: only the sample reviews above exist. */
export async function getProductReviews(productId: string): Promise<Review[]> {
  return MINE.filter((review) => review.productId === productId && review.status === 'approved');
}
