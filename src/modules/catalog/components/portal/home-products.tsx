import type { Product } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { ProductCard } from '../public/product-card';

/** Selected products for the customer home page. */
export function HomeProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="home-products-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="home-products-title" className="text-3xl font-semibold text-brand">
          Picked for you
        </h2>
        <Link
          href={routes.products.list()}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
        >
          View all<span className="sr-only"> products</span>
        </Link>
      </div>
      <ul className="grid gap-5 @lg:grid-cols-2 @5xl:grid-cols-4">
        {products.map((product, index) => (
          <li key={product.id}>
            <ProductCard product={product} tone={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}
