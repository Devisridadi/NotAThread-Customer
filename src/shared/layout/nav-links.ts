import { routes } from '@nat/contracts/routes';

export interface NavLink {
  label: string;
  href: string;
  /** Extra classes for the item in the menu on small screens. */
  className?: string;
}

export const PUBLIC_NAV: NavLink[] = [
  { label: 'Shop', href: routes.products.list() },
  // On wide screens this becomes a menu of the collections (site-header.tsx); on phones it opens the shop.
  { label: 'Collections', href: routes.products.list() },
  // Both open WhatsApp.
  { label: 'Custom order', href: routes.customOrders.new() },
  { label: 'Bulk order', href: routes.customOrders.newBulk() },
  { label: 'Contact', href: routes.contact() },
];

/** The items of the landing header. Only one of them is marked as current at a time. */
export type NavKey = 'home' | 'collections' | 'about' | 'reviews' | 'contact';

export interface LandingNavLink extends NavLink {
  /** Set on the links that belong to a part of the landing page. */
  key?: NavKey;
}

/** The landing header. The Collections menu sits after the first link. */
export const LANDING_NAV: LandingNavLink[] = [
  { key: 'home', label: 'Home', href: routes.landing() },
  // Phones leave the story off the landing page, so their menu has no link to it.
  { key: 'about', label: 'About', href: routes.landingAbout(), className: 'max-md:hidden' },
  { key: 'reviews', label: 'Reviews', href: routes.landingReviews() },
  { key: 'contact', label: 'Contact', href: routes.contact() },
];

/** Which header item each landing section belongs to, by section id. The hero has no id. */
export const LANDING_SECTION_KEYS: Record<string, NavKey> = {
  hero: 'home',
  collections: 'collections',
  featured: 'collections',
  custom: 'collections',
  story: 'about',
  'how-it-works': 'about',
  gallery: 'about',
  offers: 'about',
  bulk: 'about',
  reviews: 'reviews',
  contact: 'contact',
};

export const CUSTOMER_NAV: NavLink[] = [
  { label: 'My home', href: routes.home() },
  { label: 'Orders', href: routes.orders.list() },
  { label: 'Custom orders', href: routes.customOrders.list() },
  { label: 'Wishlist', href: routes.account.wishlist() },
  { label: 'Notifications', href: routes.account.notifications() },
  { label: 'Addresses', href: routes.account.addresses() },
  { label: 'Profile', href: routes.account.profile() },
];

/** The header of the signed-in pages. Every link stays inside them. */
export const CUSTOMER_SHOP_NAV: NavLink[] = [
  { label: 'Shop', href: routes.customerProducts.list() },
  { label: 'Custom order', href: routes.customOrders.new() },
  { label: 'Bulk order', href: routes.customOrders.newBulk() },
  { label: 'Contact', href: routes.customerContact() },
];

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 13 ---
//   // Requests need an account, so a visitor signs in first.
//   { label: 'Custom order', href: routes.auth.loginThen(routes.customOrders.new()) },
//   { label: 'Bulk order', href: routes.auth.loginThen(routes.customOrders.newBulk()) },
