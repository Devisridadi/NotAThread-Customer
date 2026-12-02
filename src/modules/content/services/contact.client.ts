/** The contact form, sent from the browser. */
import type { MessageResponse } from '@nat/contracts/auth';
import { shopPaths } from '@nat/contracts/paths';
import { apiRequest } from '@/shared/lib/api-client';

export const sendContactMessage = (body: object) => apiRequest<MessageResponse>(shopPaths.contact, { method: 'POST', body });
