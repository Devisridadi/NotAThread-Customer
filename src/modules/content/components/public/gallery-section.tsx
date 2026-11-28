import type { GalleryItem, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { GalaxyBackdrop } from '@/shared/ui/galaxy-backdrop';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SHELL } from '@/shared/ui/theme';

/** Heights and shapes repeat down the columns, which staggers the grid. */
const PHOTO_LOOKS = ['h-[32rem]', 'h-72', 'h-[22rem]', 'h-[30rem] rounded-t-full', 'h-64'];
const SIZES = '(min-width: 1024px) 40rem, (min-width: 640px) 70vw, 130vw';

interface GallerySectionProps {
  items: GalleryItem[];
  heading: Heading;
  backdrop: FileRef;
}

export function GallerySection({ items, heading, backdrop }: GallerySectionProps) {
  if (items.length === 0) return null;
  const photos = items.filter((item) => !item.cutout);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className={`border-t border-hero-peach/25 ${SECTION_SPACE}`}>
      <div className={SHELL}>
        <SectionHeading id="gallery-title" heading={heading} />
        <ul className="mt-12 gap-5 sm:columns-2 lg:columns-3">
          {items.map((item) => (
            <li key={item.id} className="mb-5 break-inside-avoid">
              {item.cutout ? (
                <figure className="relative flex h-80 items-center justify-center overflow-hidden rounded-md">
                  <GalaxyBackdrop image={backdrop} className="scale-150" />
                  <Image
                    src={item.image.url}
                    alt={item.image.alt ?? ''}
                    width={item.image.width ?? 660}
                    height={item.image.height ?? 450}
                    sizes="20rem"
                    className="relative h-auto max-h-[82%] w-3/4 object-contain"
                  />
                  <figcaption className="absolute bottom-4 left-5 text-sm [text-shadow:0_1px_8px_var(--color-hero-black)]">
                    {item.caption}
                  </figcaption>
                </figure>
              ) : (
                <figure className="relative">
                  <PhotoFrame
                    image={item.image}
                    sizes={SIZES}
                    className={`w-full rounded-md ${PHOTO_LOOKS[photos.indexOf(item) % PHOTO_LOOKS.length]!}`}
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 rounded-b-md bg-gradient-to-t from-hero-black/95 to-transparent px-5 pb-4 pt-12 text-sm">
                    {item.caption}
                  </figcaption>
                </figure>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
