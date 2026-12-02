import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getWishlist, WishlistGrid } from '@/modules/cart';
import { priceLabel, TYPE_LABELS } from '@/modules/catalog';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Wishlist' };

export default async function WishlistPage() {
  const { items: products } = await getWishlist();
  const entries = products.map((product) => ({
    productId: product.id,
    variantId: product.fulfilmentType === 'quotation_only' ? null : (product.variants.find((item) => item.inStock)?.id ?? null),
    needsOptions: product.customisationFields.some((field) => field.required),
    name: product.name,
    fulfilmentType: product.fulfilmentType,
    image: product.images[0] ?? null,
    typeLabel: TYPE_LABELS[product.fulfilmentType],
    price: priceLabel(product),
    href: routes.customerProducts.detail(product.slug),
  }));

  return (
    <>
      <PageHeader title="Wishlist" description="Products you saved for later." />
      <WishlistGrid entries={entries} />
    </>
  );
}
