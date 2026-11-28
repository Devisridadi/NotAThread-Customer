import type { FeaturedReview } from '@nat/contracts/content/landing';
import type { Review } from '@nat/contracts/entities';
import { photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA, not real customer feedback. Replace with approved, admin-featured reviews
 * from the API before any public launch.
 */
const FEATURED: FeaturedReview[] = [1, 2, 3].map((n) => ({
  id: `sample-review-${n}`,
  userDisplayName: `Sample customer ${n}`,
  productName: 'Sample product',
  rating: 5,
  body: 'Placeholder review text. Approved customer reviews selected by the admin will appear here.',
  image: n === 1 ? photo('detail-pet', 1000, 1100, 'Pet portrait that goes with this sample review') : null,
}));

export async function getFeaturedReviews(): Promise<FeaturedReview[]> {
  return FEATURED;
}

/* SAMPLE DATA. Replace with the customer's own reviews from the API. */
const MINE: Review[] = [
  {
    id: 'sample-my-review-1',
    userDisplayName: 'Sample Customer',
    productId: 'prd-heirloom-occasion-gift-hamper',
    orderId: 'order-NAT-ORD-000104',
    rating: 4,
    body: 'Sample review that is waiting for approval.',
    images: [photo('detail-yarn', 1100, 1100, 'Photo attached to the review')],
    status: 'pending',
    createdAt: '2026-10-12T09:00:00Z',
  },
  {
    id: 'sample-my-review-2',
    userDisplayName: 'Sample Customer',
    productId: 'prd-solstice-sculpted-wave-rug',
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
