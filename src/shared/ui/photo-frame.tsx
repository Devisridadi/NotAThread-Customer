import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { BrandStar } from './brand-star';

interface PhotoFrameProps {
  image: FileRef | null;
  /** Responsive width hint, passed to next/image. */
  sizes: string;
  /** Must give the box a size, and may shape it. */
  className: string;
  imageClassName?: string;
  /** Room around a cut-out. Replace it where something overlaps the box. */
  cutoutClassName?: string;
  /** Artwork behind a cut-out, in place of the plain plum. Photographs do not show it. */
  backdrop?: ReactNode;
  /** Use when nearby text already names the subject. */
  decorative?: boolean;
}

/**
 * An image in a shaped box. A photograph fills it, under a faint plum wash that ties daylight
 * pictures to the galaxy. A cut-out sits whole on plum, clear of curved edges, and ignores
 * `imageClassName`. The wash is a plain overlay: blend modes make scrolling heavy on weak graphics chips.
 */
export function PhotoFrame({ image, sizes, className, imageClassName = '', cutoutClassName = 'p-[11%]', backdrop, decorative = false }: PhotoFrameProps) {
  const whole = image !== null && isCutout(image);

  return (
    <span className={`relative block overflow-hidden ${image ? 'bg-hero-plum' : 'bg-hero-black'} ${className}`}>
      {image ? (
        <>
          {whole && backdrop}
          <Image
            src={image.url}
            alt={decorative ? '' : (image.alt ?? '')}
            fill
            sizes={sizes}
            className={whole ? `object-contain ${cutoutClassName}` : `object-cover ${imageClassName}`}
          />
          {!whole && <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-plum/[0.14]" />}
        </>
      ) : (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-3 text-center">
          <BrandStar className="h-10 w-9 text-hero-peach/80" />
          <span className="text-[0.7rem] uppercase tracking-[0.18em] text-hero-sand/80">Photograph coming soon</span>
        </span>
      )}
    </span>
  );
}
