import type { Collection, Product, Subcategory, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush } from 'lucide-react';
import Link from 'next/link';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { ButtonLink } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';
import { HomeProductGrid } from './home-product-grid';
import { pieceCount } from './shop-tile';

interface SubcategoryShelfProps {
  collection: Collection;
  subcategory: Subcategory;
  /** Every subcollection of the collection, for moving between them. */
  siblings: Subcategory[];
  /** The published pieces of this subcollection. */
  products: Product[];
  newIds: Uuid[];
}

/** The third step of the shop: the pieces of one subcollection. */
export function SubcategoryShelf({ collection, subcategory, siblings, products, newIds }: SubcategoryShelfProps) {
  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Shop', href: routes.customerProducts.list() },
          { label: collection.name, href: routes.customerCollections.detail(collection.slug) },
        ]}
      />
      <PageHeader title={subcategory.name} description={pieceCount(products.length)} />

      <div className="space-y-6">
        {siblings.length > 1 && (
          <nav aria-label={`Subcollections of ${collection.name}`}>
            <ul className="flex flex-wrap gap-2">
              {siblings.map((item) => {
                const current = item.id === subcategory.id;
                return (
                  <li key={item.id}>
                    <Link
                      href={routes.customerCollections.subcategory(collection.slug, item.slug)}
                      aria-current={current ? 'page' : undefined}
                      className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold ${
                        current ? 'border-brand bg-brand text-brand-contrast' : 'border-border bg-surface hover:border-brand'
                      }`}
                    >
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {products.length === 0 ? (
          <EmptyState
            icon={<Brush className="size-6" />}
            title="No pieces here yet"
            description="Tell us what you have in mind and we will send you a quotation."
            action={<ButtonLink href={routes.customOrders.new()}>Request a custom piece</ButtonLink>}
          />
        ) : (
          <HomeProductGrid products={products} collections={[collection]} newIds={newIds} eagerCount={4} />
        )}
      </div>
    </div>
  );
}
