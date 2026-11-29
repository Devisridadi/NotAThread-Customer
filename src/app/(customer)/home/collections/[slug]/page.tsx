import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView, getCollectionBySlug, getCollections } from '@/modules/catalog';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await getCollectionBySlug(slug))?.collection.name ?? 'Collection' };
}

export default async function CustomerCollectionPage({ params }: Props) {
  const { slug } = await params;
  const [found, collections] = await Promise.all([getCollectionBySlug(slug), getCollections()]);
  if (!found) notFound();

  return (
    <CollectionView
      {...found}
      collections={collections}
      hrefFor={routes.customerCollections.detail}
      productHref={routes.customerProducts.detail}
      back={{ href: routes.home(), label: 'My home' }}
    />
  );
}
