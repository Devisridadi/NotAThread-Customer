import { routes } from '@nat/contracts/routes';

export interface NavLink {
  label: string;
  href: string;
}

export const PUBLIC_NAV: NavLink[] = [
  { label: 'Shop', href: routes.products.list() },
  { label: 'Collections', href: routes.landingCollections() },
  { label: 'Custom order', href: routes.customOrders.new() },
  { label: 'Bulk order', href: routes.customOrders.newBulk() },
  { label: 'Contact', href: routes.contact() },
];

/** The landing header. The Collections menu sits after the first link. */
export const LANDING_NAV: NavLink[] = [
  { label: 'Home', href: routes.landing() },
  { label: 'About', href: routes.landingAbout() },
  { label: 'Reviews', href: routes.landingReviews() },
  { label: 'Contact', href: routes.contact() },
];

export const CUSTOMER_NAV: NavLink[] = [
  { label: 'My home', href: routes.home() },
  { label: 'Orders', href: routes.orders.list() },
  { label: 'Custom orders', href: routes.customOrders.list() },
  { label: 'Wishlist', href: routes.account.wishlist() },
  { label: 'Notifications', href: routes.account.notifications() },
  { label: 'Addresses', href: routes.account.addresses() },
  { label: 'Profile', href: routes.account.profile() },
];
