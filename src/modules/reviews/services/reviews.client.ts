/** Review calls made from the browser. */
import type { Review } from '@nat/contracts/entities';
import { shopPaths } from '@nat/contracts/paths';
import { apiRequest } from '@/shared/lib/api-client';

export const createReview = (body: object) => apiRequest<Review>(shopPaths.reviews.root, { method: 'POST', body });
export const updateReview = (id: string, body: object) => apiRequest<Review>(shopPaths.reviews.review(id), { method: 'PATCH', body });
