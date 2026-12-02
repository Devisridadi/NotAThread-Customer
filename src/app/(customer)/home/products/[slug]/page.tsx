import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getWishlist } from '@/modules/cart';
import { getCollections, getProductBySlug, getSubcategories, HomeProducts, ProductView } from '@/modules/catalog';
import { getSiteSettings } from '@/modules/content';
import { getProductReviews, ProductReviews } from '@/modules/reviews';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await getProductBySlug(slug))?.product.name ?? 'Product' };
}

export default async function CustomerProductPage({ params }: Props) {
  const { slug } = await params;
  const found = await getProductBySlug(slug);
  if (!found) notFound();
  const [collections, subcategories, settings, reviews, wishlist] = await Promise.all([
    getCollections(),
    getSubcategories(),
    getSiteSettings(),
    getProductReviews(found.product.id),
    getWishlist(),
  ]);

  return (
    // The key gives each product its own choices and messages when moving between related pieces.
    <div key={found.product.id} className="space-y-10">
      <ProductView
        product={found.product}
        collection={found.collection}
        subcategory={subcategories.find((item) => item.id === found.product.subcategoryId) ?? null}
        serviceAreas={settings.serviceAreas}
        saved={wishlist.productIds.includes(found.product.id)}
      />
      <ProductReviews reviews={reviews} />
      <HomeProducts id="product-related" title="More from this collection" products={found.related} collections={collections} />
    </div>
  );
}
