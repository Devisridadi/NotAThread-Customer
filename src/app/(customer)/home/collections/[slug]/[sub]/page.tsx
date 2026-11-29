import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCollectionBySlug, getNewProducts, getSubcategories, SubcategoryShelf } from '@/modules/catalog';

type Props = { params: Promise<{ slug: string; sub: string }> };

/** The collection and its subcollection, or null when either address is unknown. */
async function find({ params }: Props) {
  const { slug, sub } = await params;
  const [found, subcategories] = await Promise.all([getCollectionBySlug(slug), getSubcategories()]);
  if (!found) return null;
  const siblings = subcategories.filter((item) => item.collectionId === found.collection.id);
  const subcategory = siblings.find((item) => item.slug === sub);
  return subcategory ? { ...found, siblings, subcategory } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.subcategory.name ?? 'Collection' };
}

export default async function CustomerSubcategoryPage(props: Props) {
  const [found, newProducts] = await Promise.all([find(props), getNewProducts()]);
  if (!found) notFound();

  return (
    <SubcategoryShelf
      collection={found.collection}
      subcategory={found.subcategory}
      siblings={found.siblings}
      products={found.products.filter((item) => item.subcategoryId === found.subcategory.id)}
      newIds={newProducts.map((item) => item.id)}
    />
  );
}
