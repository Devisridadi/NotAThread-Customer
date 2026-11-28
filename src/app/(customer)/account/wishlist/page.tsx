import type { Metadata } from 'next';
import { getWishlistProductIds, WishlistGrid } from '@/modules/cart';
import { getProductsByIds, ProductCard } from '@/modules/catalog';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Wishlist' };

export default async function WishlistPage() {
  const products = await getProductsByIds(await getWishlistProductIds());
  const entries = products.map((product, index) => ({
    productId: product.id,
    name: product.name,
    fulfilmentType: product.fulfilmentType,
    card: <ProductCard product={product} tone={index} eager={index < 2} />,
  }));

  return (
    <>
      <PageHeader title="Wishlist" description="Products you saved for later." />
      <WishlistGrid entries={entries} />
    </>
  );
}
