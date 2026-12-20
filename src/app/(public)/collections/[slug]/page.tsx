import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView, getCollectionBySlug, getCollections } from '@/modules/catalog';
import { shareMetadata } from '@/shared/lib/seo';
import { Container } from '@/shared/ui/container';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getCollectionBySlug(slug);
  return found
    ? shareMetadata({
        title: found.collection.name,
        description: found.collection.description ?? `Handmade tufted ${found.collection.name.toLowerCase()} pieces from Not a Thread.`,
        path: routes.collections.detail(slug),
        image: found.collection.image,
      })
    : { title: 'Collection' };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const [found, collections] = await Promise.all([getCollectionBySlug(slug), getCollections()]);
  if (!found) notFound();

  return (
    <Container className="@container py-8 sm:py-12">
      <CollectionView
        {...found}
        collections={collections}
        hrefFor={routes.collections.detail}
        back={{ href: routes.products.list(), label: 'All collections' }}
      />
    </Container>
  );
}
