import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { BrandStar } from './brand-star';

interface PhotoFrameProps {
  image: FileRef | null;
  /** Responsive width hint, passed to next/image. */
  sizes: string;
  /** Must give the box a size, and may shape it. */
  className: string;
  imageClassName?: string;
  /** Use when nearby text already names the subject. */
  decorative?: boolean;
}

/**
 * A photograph filling a shaped box, under a faint plum wash that ties daylight pictures to the
 * galaxy. The wash is a plain overlay: blend modes make scrolling heavy on weak graphics chips.
 */
export function PhotoFrame({ image, sizes, className, imageClassName = '', decorative = false }: PhotoFrameProps) {
  return (
    <span className={`relative block overflow-hidden ${image ? 'bg-hero-plum' : 'bg-hero-black'} ${className}`}>
      {image ? (
        <>
          <Image
            src={image.url}
            alt={decorative ? '' : (image.alt ?? '')}
            fill
            sizes={sizes}
            className={`object-cover ${imageClassName}`}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-plum/[0.14]" />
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
