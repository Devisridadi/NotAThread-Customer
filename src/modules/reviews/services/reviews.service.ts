/** Server components: reviews read from the API. Only approved reviews are ever public. */
import type { FeaturedReview } from '@nat/contracts/content/landing';
import { shopPaths } from '@nat/contracts/paths';
import type { ProductReviewList, ReviewTarget } from '@nat/contracts/reviews';
import { readAsCustomer } from '@/shared/lib/current-customer';
import { publicGet } from '@/shared/lib/public-api';
import { BUILT_IN_REVIEWS } from './built-in-reviews';

/**
 * Only approved reviews. Until the first one is featured on the landing page (or if the backend
 * cannot be reached), the landing page shows reviews that are plainly marked as samples.
 */
export async function getFeaturedReviews(placement: 'landing' | 'home' = 'landing'): Promise<FeaturedReview[]> {
  const answer = await publicGet<FeaturedReview[]>(`${shopPaths.reviews.featured}?placement=${placement}`, ['reviews']);
  if (placement !== 'landing') return answer?.data ?? [];
  return answer && answer.data.length > 0 ? answer.data : BUILT_IN_REVIEWS;
}

export async function getProductReviews(slug: string): Promise<ProductReviewList> {
  return (await publicGet<ProductReviewList>(shopPaths.reviews.ofProduct(slug), ['reviews']))?.data ?? { reviews: [], average: null, count: 0 };
}

/** The customer's delivered pieces, each with their review of it if there is one. */
export const getReviewTargets = (): Promise<ReviewTarget[]> => readAsCustomer<ReviewTarget[]>(shopPaths.reviews.eligible, []);
