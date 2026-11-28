import type { Product } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ButtonLink } from '@/shared/ui/button-link';
import { Reveal } from '@/shared/ui/reveal';
import { Section } from '@/shared/ui/section';
import { ProductCard } from './product-card';

export function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <Section
      id="featured"
      eyebrow="Sample products and prices"
      title="Featured pieces"
      muted
      action={
        <div>
          <ButtonLink href={routes.products.list()} variant="outline">
            Shop all
          </ButtonLink>
        </div>
      }
    >
      {products.length === 0 ? (
        <p className="text-text-muted">Featured pieces will appear here soon.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <li key={product.id}>
              <Reveal delayMs={index * 80} className="h-full">
                <ProductCard product={product} tone={index + 1} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
