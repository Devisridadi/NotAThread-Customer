import type { LinkContent } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { getHomeSaved } from './content.service';

/* Content of the signed-in home page. The admin's banner replaces the standing invitation when switched on. */

export interface HomeShortcut extends LinkContent {
  icon: 'orders' | 'custom' | 'wishlist' | 'cart' | 'profile';
  description: string;
}

export interface HomePromo {
  title: string;
  body: string;
  cta: LinkContent;
  secondaryCta: LinkContent | null;
}

const SHORTCUTS: HomeShortcut[] = [
  { icon: 'orders', label: 'Orders', description: 'Track and review', href: routes.orders.list() },
  { icon: 'custom', label: 'Custom orders', description: 'Requests and quotes', href: routes.customOrders.list() },
  { icon: 'wishlist', label: 'Wishlist', description: 'Saved pieces', href: routes.account.wishlist() },
  { icon: 'cart', label: 'Cart', description: 'Ready to check out', href: routes.cart() },
  { icon: 'profile', label: 'Profile', description: 'Details and password', href: routes.account.profile() },
];

const PROMO: HomePromo = {
  title: 'Have something in mind?',
  body: 'Share your idea and reference photos. We review it and send you a quotation to accept or reject.',
  cta: { label: 'Start a custom order', href: routes.customOrders.new() },
  secondaryCta: { label: 'Ask about a bulk order', href: routes.customOrders.newBulk() },
};

export async function getHomeShortcuts(): Promise<HomeShortcut[]> {
  return SHORTCUTS;
}

export async function getHomePromo(): Promise<HomePromo> {
  const { homePromo } = await getHomeSaved();
  if (!homePromo.isActive) return PROMO;
  return {
    title: homePromo.title,
    body: homePromo.body,
    cta: { label: homePromo.linkLabel || 'Take a look', href: homePromo.linkHref || routes.customerProducts.list() },
    secondaryCta: null,
  };
}
