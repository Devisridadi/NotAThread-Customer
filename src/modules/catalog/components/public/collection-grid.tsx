import type { Collection } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { Media } from '@/shared/ui/media';
import { Reveal } from '@/shared/ui/reveal';
import { Section } from '@/shared/ui/section';

export function CollectionGrid({ collections }: { collections: Collection[] }) {
  return (
    <Section id="collections" eyebrow="Browse by theme" title="Our collections">
      {collections.length === 0 ? (
        <p className="text-text-muted">Collections will appear here soon.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {collections.map((collection, index) => (
            // First two cards are wide so five items fill the grid without a gap.
            <li key={collection.id} className={index < 2 ? 'lg:col-span-3' : 'lg:col-span-2 sm:last:col-span-2 lg:last:col-span-2'}>
              <Reveal delayMs={index * 80} className="h-full">
                <Link
                  href={routes.collections.detail(collection.slug)}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand hover:shadow-lg"
                >
                  <Media
                    image={collection.image}
                    tone={index}
                    sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                    className="h-64 w-full"
                  />
                  <span className="flex flex-1 items-end justify-between gap-4 p-6">
                    <span>
                      <span className="block font-display text-3xl font-semibold text-brand">{collection.name}</span>
                      <span className="mt-1 block text-sm text-text-muted">{collection.description}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-6 shrink-0 text-brand transition group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
