/** Cart and wishlist reads for server components: the signed-in customer's own, from the API. */
import type { CartView, WishlistView } from '@nat/contracts/cart';
import { shopPaths } from '@nat/contracts/paths';
import { readAsCustomer } from '@/shared/lib/current-customer';
import { EMPTY_CART, EMPTY_WISHLIST } from '@/shared/lib/shop-api';

export const getCart = (): Promise<CartView> => readAsCustomer<CartView>(shopPaths.cart.root, EMPTY_CART);
export const getWishlist = (): Promise<WishlistView> => readAsCustomer<WishlistView>(shopPaths.wishlist.root, EMPTY_WISHLIST);
