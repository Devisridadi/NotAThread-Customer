import type { Metadata } from 'next';
import { GuestCartView, type GuestCatalogueItem } from '@/modules/cart';
import { getProducts } from '@/modules/catalog';
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false } };

export default async function GuestCartPage() {
  const catalogue: GuestCatalogueItem[] = (await getProducts()).map((product) => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0] ?? null,
    madeToOrder: product.fulfilmentType === 'made_to_order',
    questions: Object.fromEntries(product.customisationFields.map((field) => [field.key, field.label])),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      name: [variant.size, variant.colour, variant.design].filter(Boolean).join(', '),
      pricePaise: variant.pricePaise,
      inStock: variant.inStock,
    })),
  }));

  return (
    <Container className="@container py-8 sm:py-12">
      <PageHeader title="Your cart" description="Check your items and quantities. You sign in when you check out." />
      <GuestCartView catalogue={catalogue} />
    </Container>
  );
}
