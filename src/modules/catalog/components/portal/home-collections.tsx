import type { Collection } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { Media } from '@/shared/ui/media';

/** A compact row of collections for the customer home page. */
export function HomeCollections({ collections }: { collections: Collection[] }) {
  if (collections.length === 0) return null;

  return (
    <section aria-labelledby="home-collections-title">
      <h2 id="home-collections-title" className="mb-4 text-3xl font-semibold text-brand">
        Shop by collection
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {collections.map((collection, index) => (
          <li key={collection.id}>
            <Link
              href={routes.customerCollections.detail(collection.slug)}
              className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand hover:shadow-lg"
            >
              <Media
                image={collection.image}
                tone={index}
                sizes="(min-width: 1280px) 18vw, (min-width: 768px) 25vw, 50vw"
                className="aspect-square w-full"
                decorative
              />
              <span className="px-4 py-3 text-sm font-semibold">{collection.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
