/** Custom and bulk request calls made from the browser. The server decides what is allowed. */
import { shopPaths } from '@nat/contracts/paths';
import type { CustomRequestDetail } from '@nat/contracts/requests';
import { apiRequest } from '@/shared/lib/api-client';

const post = (path: string, body: object, headers?: Record<string, string>) =>
  apiRequest<CustomRequestDetail>(path, { method: 'POST', body, headers });

/** `key` identifies this attempt: sending it again returns the same request and never a second one. */
export const submitRequest = (body: object, key: string) => post(shopPaths.customOrders.root, body, { 'Idempotency-Key': key });
export const sendRequestMessage = (ref: string, body: { body: string; attachmentFileIds: string[] }) =>
  post(shopPaths.customOrders.messages(ref), body);
export const withdrawRequest = (ref: string) => post(shopPaths.customOrders.withdraw(ref), {});
export const acceptQuotation = (ref: string, version: number, addressId: string) => post(shopPaths.customOrders.accept(ref, version), { addressId });
export const rejectQuotation = (ref: string, version: number) => post(shopPaths.customOrders.reject(ref, version), {});
