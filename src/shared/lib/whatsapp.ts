import { routes } from '@nat/contracts/routes';

/**
 * A chat with the shop that opens with the message already typed. Until the shop's number is saved in
 * the admin settings, the link leads to the contact page.
 */
export function whatsappLink(number: string | null | undefined, message: string): string {
  const digits = number?.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : routes.contact();
}
