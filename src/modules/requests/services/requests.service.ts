/** Server components: the customer's custom and bulk requests, read from the API. */
import { shopPaths } from '@nat/contracts/paths';
import type { CustomOrderListItem, CustomRequestDetail } from '@nat/contracts/requests';
import { readAsCustomer, readOptionalAsCustomer } from '@/shared/lib/current-customer';

/** How a request proceeds, shown beside the request forms. */
const STEPS = [
  { title: 'Share your idea', body: 'Describe what you want and add reference photos.' },
  { title: 'Get a quotation', body: 'We review your request and send you a price to accept or reject.' },
  { title: 'We make it by hand', body: 'Your piece is tufted, finished and quality checked.' },
  { title: 'Delivered to you', body: 'Follow each stage from your account until it arrives.' },
];

export async function getRequestSteps() {
  return STEPS;
}

/** Newest first (the latest 100). */
export async function getCustomRequests(): Promise<CustomOrderListItem[]> {
  return readAsCustomer<CustomOrderListItem[]>(`${shopPaths.customOrders.root}?pageSize=100`, []);
}

export async function getCustomRequest(ref: string): Promise<CustomRequestDetail | null> {
  return readOptionalAsCustomer<CustomRequestDetail>(shopPaths.customOrders.detail(ref));
}
