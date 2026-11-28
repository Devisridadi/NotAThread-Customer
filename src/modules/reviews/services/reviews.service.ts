import type { FeaturedReview } from '@nat/contracts/content/landing';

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
}));

export async function getFeaturedReviews(): Promise<FeaturedReview[]> {
  return FEATURED;
}
