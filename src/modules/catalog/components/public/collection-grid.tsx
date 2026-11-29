import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { Collection, FileRef } from '@nat/contracts/entities';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SHELL } from '@/shared/ui/theme';
import { CollectionRail } from './collection-rail';

/** The order along the rail. Collections the admin adds later hang at the end. */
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

/** The collections on a shop rail (collection-rail.tsx). */
export function CollectionGrid({ collections, heading, planet }: CollectionGridProps) {
  const ordered = [...collections].sort((a, b) => rank(a) - rank(b));

  return (
    <section id="collections" aria-labelledby="collections-title" className={`relative overflow-clip ${SECTION_SPACE}`}>
      <div className={`relative ${SHELL}`}>
        <SectionHeading id="collections-title" heading={heading} centred />
        {ordered.length === 0 ? (
          <p className="mt-12 text-center text-hero-sand/90">Collections will appear here soon.</p>
        ) : (
          <CollectionRail collections={ordered} planet={planet} />
        )}
      </div>
    </section>
  );
}
