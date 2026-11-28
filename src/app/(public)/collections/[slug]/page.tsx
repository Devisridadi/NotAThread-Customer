import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView, getCollectionBySlug, getCollections } from '@/modules/catalog';
import { Container } from '@/shared/ui/container';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getCollectionBySlug(slug);
  return found
    ? {
        title: found.collection.name,
        description: found.collection.description,
        alternates: { canonical: routes.collections.detail(slug) },
      }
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
        back={{ href: routes.landingCollections(), label: 'All collections' }}
      />
    </Container>
  );
}
