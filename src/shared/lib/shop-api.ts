/** Cart and wishlist calls made from the browser. The server is the only one that decides prices and stock. */
import type { CartView, MergeResult, WishlistView } from '@nat/contracts/cart';
import { shopPaths } from '@nat/contracts/paths';
import type { CheckoutQuote, OrderDetail } from '@nat/contracts/orders';
import { apiRequest } from '@/shared/lib/api-client';

export const EMPTY_CART: CartView = { lines: [], itemCount: 0, subtotalPaise: 0, hasIssues: false };
export const EMPTY_WISHLIST: WishlistView = { productIds: [], items: [] };

export interface AddToCart {
  variantId: string;
  quantity: number;
  customisation: Record<string, string> | null;
}

/** Adds this many more of a choice. */
export const addToCart = (body: AddToCart) => apiRequest<CartView>(shopPaths.cart.items, { method: 'PUT', body });
export const setLineQuantity = (id: string, quantity: number) =>
  apiRequest<CartView>(shopPaths.cart.item(id), { method: 'PATCH', body: { quantity } });
export const removeLine = (id: string) => apiRequest<CartView>(shopPaths.cart.item(id), { method: 'DELETE' });
export const mergeCart = (items: AddToCart[]) => apiRequest<MergeResult>(shopPaths.cart.merge, { method: 'POST', body: { items } });

export const saveToWishlist = (productId: string) =>
  apiRequest<WishlistView>(shopPaths.wishlist.item(productId), { method: 'PUT' });
export const removeFromWishlist = (productId: string) =>
  apiRequest<WishlistView>(shopPaths.wishlist.item(productId), { method: 'DELETE' });

/* Checkout and orders */

export const quoteCheckout = (body: { addressId: string; couponCode: string | null }) =>
  apiRequest<CheckoutQuote>(shopPaths.checkout.quote, { method: 'POST', body });

/** `key` identifies this attempt: sending it again returns the same order and never a second one. */
export const placeOrder = (body: { addressId: string; couponCode: string | null; quoteToken: string; note: string | null }, key: string) =>
  apiRequest<OrderDetail>(shopPaths.orders.root, {
    method: 'POST',
    body: { ...body, paymentMethod: 'cod' },
    headers: { 'Idempotency-Key': key },
  });

export const cancelOrder = (ref: string, reason: string | null) =>
  apiRequest<OrderDetail>(shopPaths.orders.cancel(ref), { method: 'POST', body: { reason } });
