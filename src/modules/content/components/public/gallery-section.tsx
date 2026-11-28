import type { GalleryItem, SectionHeading as Heading } from '@nat/contracts/content/landing';
import Image from 'next/image';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SHELL } from '@/shared/ui/theme';

/*
 * A loose constellation: an even grid whose middle column sits lower, so the pieces read as points
 * scattered across the sky rather than rows. Every piece has the same room; the shapes take turns.
 */
const PHOTO_LOOKS = ['rounded-md', 'rounded-b-md rounded-t-full', 'rounded-md'];
const LOOSE = 'lg:[&:nth-child(3n+2)]:translate-y-12';
/* A soft glow behind the piece under the pointer. Only its opacity changes. */
const GLOW =
  'pointer-events-none absolute -inset-3 rounded-[2rem] opacity-0 transition-opacity duration-500 group-hover:opacity-100 ' +
  'bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-peach)_22%,transparent),color-mix(in_srgb,var(--color-hero-lavender)_14%,transparent)_55%,transparent)]';
const SIZES = '(min-width: 1024px) 40rem, (min-width: 640px) 70vw, 130vw';

interface GallerySectionProps {
  items: GalleryItem[];
  heading: Heading;
}

export function GallerySection({ items, heading }: GallerySectionProps) {
  if (items.length === 0) return null;
  const photos = items.filter((item) => !item.cutout);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className={SECTION_SPACE}>
      <div className={SHELL}>
        <SectionHeading id="gallery-title" heading={heading} />
        <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:pb-12">
          {items.map((item) => (
            <li key={item.id} className={`group relative ${LOOSE}`}>
              <span aria-hidden="true" className={GLOW} />
              {item.cutout ? (
                <figure className="relative flex h-80 flex-col items-center justify-center gap-4">
                  <Image
                    src={item.image.url}
                    alt={item.image.alt ?? ''}
                    width={item.image.width ?? 660}
                    height={item.image.height ?? 450}
                    sizes="20rem"
                    className="h-auto max-h-[82%] w-3/4 object-contain"
                  />
                  <figcaption className="text-sm [text-shadow:0_1px_8px_var(--color-hero-black)]">
                    {item.caption}
                  </figcaption>
                </figure>
              ) : (
                <figure className="relative">
                  <PhotoFrame
                    image={item.image}
                    sizes={SIZES}
                    className={`h-80 w-full ${PHOTO_LOOKS[photos.indexOf(item) % PHOTO_LOOKS.length]!}`}
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 rounded-b-md bg-gradient-to-t from-hero-black/95 via-hero-black/70 to-transparent px-5 pb-4 pt-12 text-sm">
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
