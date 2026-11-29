import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { Collection, FileRef } from '@nat/contracts/entities';
import { CollectionUfo } from './collection-ufo';

/** The order the cards come out in. Collections the admin adds later come at the end. */
const ORDER = ['wedding', 'custom-frames', 'pet-portraits', 'mini-crafts', 'custom-rugs'];
const rank = (collection: Collection) => {
  const index = ORDER.indexOf(collection.slug);
  return index === -1 ? ORDER.length : index;
};

interface CollectionGridProps {
  collections: Collection[];
  heading: Heading;
  /** Stands in for a collection that has no photograph yet. */
  planet: FileRef;
}

/** The collections, beamed down by a small flying saucer (collection-ufo.tsx). */
export function CollectionGrid({ collections, heading, planet }: CollectionGridProps) {
  const ordered = [...collections].sort((a, b) => rank(a) - rank(b));
  if (ordered.length === 0) return null;
  return <CollectionUfo collections={ordered} heading={heading} planet={planet} />;
}
