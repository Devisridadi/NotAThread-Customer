import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';

/**
 * The hero's galaxy, held still behind the whole landing page while the sections scroll over it.
 * It sits on its own layer, so scrolling moves the content without redrawing the sky. The parent
 * must be `isolate`. The height ignores mobile browser bars, so the picture does not jump.
 */
export function GalaxySky({ image }: { image: FileRef }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh [transform:translateZ(0)]">
      <Image
        src={image.url}
        alt=""
        fill
        // Behind the hero at first, so it waits for the logo and the hero artwork.
        loading="eager"
        fetchPriority="low"
        quality={65}
        sizes="(max-aspect-ratio: 11/10) 180vh, 100vw"
        // Upright screens see a slice: this one keeps the bright arm of the galaxy in view.
        className="object-cover opacity-85 [@media(max-aspect-ratio:11/10)]:object-[68%_center]"
      />
    </div>
  );
}
