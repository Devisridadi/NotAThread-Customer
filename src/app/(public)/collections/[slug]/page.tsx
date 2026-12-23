import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView, getCollectionBySlug, getCollections } from '@/modules/catalog';
import { breadcrumbJsonLd, jsonLdHtml, shareMetadata } from '@/shared/lib/seo';
import { collectionCopy } from '@/shared/lib/search-copy';
import { Container } from '@/shared/ui/container';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getCollectionBySlug(slug);
  return found
    ? shareMetadata({
        title: collectionCopy(found.collection).title,
        description: collectionCopy(found.collection).description,
        path: routes.collections.detail(slug),
        image: found.collection.image,
      })
    : { title: 'Collection' };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const [found, collections] = await Promise.all([getCollectionBySlug(slug), getCollections()]);
  if (!found) notFound();
  const { about } = collectionCopy(found.collection);
  const trail = [
    { name: 'Home', path: routes.landing() },
    { name: 'Shop', path: routes.products.list() },
    { name: found.collection.name, path: routes.collections.detail(slug) },
  ];

  return (
    <Container className="@container py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(breadcrumbJsonLd(trail))} />
      <CollectionView
        {...found}
        collections={collections}
        hrefFor={routes.collections.detail}
        back={{ href: routes.products.list(), label: 'All collections' }}
      />
      <section aria-labelledby="about-collection" className="mt-12 max-w-2xl space-y-3 border-t border-border pt-8">
        <h2 id="about-collection" className="text-2xl font-semibold text-brand">
          {about.heading}
        </h2>
        {about.body.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-text-muted">
            {paragraph}
          </p>
        ))}
      </section>
    </Container>
  );
}
