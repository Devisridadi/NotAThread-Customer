import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionShelf, getCollectionBySlug, getSubcategories } from '@/modules/catalog';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await getCollectionBySlug(slug))?.collection.name ?? 'Collection' };
}

export default async function CustomerCollectionPage({ params }: Props) {
  const { slug } = await params;
  const [found, subcategories] = await Promise.all([getCollectionBySlug(slug), getSubcategories()]);
  if (!found) notFound();

  return (
    <CollectionShelf
      {...found}
      subcategories={subcategories.filter((item) => item.collectionId === found.collection.id)}
    />
  );
}
