import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getCollections, getNewProducts, searchProducts, ShopView } from '@/modules/catalog';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'All pieces', alternates: { canonical: routes.products.all() } };

export default async function AllPiecesPage() {
  const [first, collections, newProducts] = await Promise.all([searchProducts({ pageSize: 12 }), getCollections(), getNewProducts()]);

  return (
    <Container className="@container py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Shop', href: routes.products.list() }]} />
      <PageHeader title="All pieces" description="Search and filter every piece. Sample prices are placeholders." />
      <ShopView
        initial={first.facets && first.pagination ? { items: first.items, facets: first.facets, pagination: first.pagination } : null}
        collections={collections}
        newIds={newProducts.map((item) => item.id)}
        audience="guest"
      />
    </Container>
  );
}
