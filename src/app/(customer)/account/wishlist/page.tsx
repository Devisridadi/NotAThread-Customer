import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getWishlistProductIds, WishlistGrid } from '@/modules/cart';
import { getProductsByIds, priceLabel, ProductCard, TYPE_LABELS } from '@/modules/catalog';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Wishlist' };

export default async function WishlistPage() {
  const products = await getProductsByIds(await getWishlistProductIds());
  const entries = products.map((product, index) => ({
    productId: product.id,
    name: product.name,
    fulfilmentType: product.fulfilmentType,
    image: product.images[0] ?? null,
    typeLabel: TYPE_LABELS[product.fulfilmentType],
    price: priceLabel(product),
    href: routes.products.detail(product.slug),
    card: <ProductCard product={product} tone={index} eager={index < 2} />,
  }));

  return (
    <>
      <PageHeader title="Wishlist" description="Products you saved for later." />
      <WishlistGrid entries={entries} />
    </>
  );
}
