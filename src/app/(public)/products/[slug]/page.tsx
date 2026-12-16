import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCollections, getProductBySlug, getSubcategories, HomeProducts, ProductView } from '@/modules/catalog';
import { getSiteSettings } from '@/modules/content';
import { getProductReviews, ProductReviews } from '@/modules/reviews';
import { Container } from '@/shared/ui/container';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getProductBySlug(slug);
  return found
    ? {
        title: found.product.name,
        description: found.product.description,
        alternates: { canonical: routes.products.detail(slug) },
      }
    : { title: 'Product' };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const found = await getProductBySlug(slug);
  if (!found) notFound();
  const [collections, subcategories, settings, reviews] = await Promise.all([
    getCollections(),
    getSubcategories(),
    getSiteSettings(),
    getProductReviews(found.product.slug),
  ]);

  return (
    // The key gives each product its own choices and messages when moving between related pieces.
    <Container key={found.product.id} className="@container space-y-10 py-8 sm:py-12">
      <ProductView
        product={found.product}
        collection={found.collection}
        subcategory={subcategories.find((item) => item.id === found.product.subcategoryId) ?? null}
        serviceAreas={settings.serviceAreas}
        audience="guest"
        whatsapp={settings.whatsappE164}
      />
      <ProductReviews list={reviews} />
      <HomeProducts
        id="product-related"
        title="More from this collection"
        products={found.related}
        collections={collections}
        audience="guest"
      />
    </Container>
  );
}
