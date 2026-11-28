import type { FeaturedReview } from '@nat/contracts/content/landing';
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
