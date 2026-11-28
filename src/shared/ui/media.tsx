import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { PlaceholderArt } from './placeholder-art';

interface MediaProps {
  image: FileRef | null;
  /** Responsive width hint, passed to next/image. */
  sizes: string;
  /** Must give the box a size, for example "aspect-square w-full". */
  className: string;
  /** Placeholder colour used when there is no image. */
  tone?: number;
  /** Use when nearby text already names the subject. */
  decorative?: boolean;
  /** Only for the hero image. */
  preload?: boolean;
  /** For another image that is on screen at first paint. Do not combine with `preload`. */
  eager?: boolean;
}

/** An image cropped to fill its box. */
export function Media({ image, sizes, className, tone = 0, decorative = false, preload = false, eager = false }: MediaProps) {
  if (!image) return <PlaceholderArt tone={tone} className={className} />;

  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <Image
        src={image.url}
        alt={decorative ? '' : (image.alt ?? '')}
        fill
        sizes={sizes}
        preload={preload}
        loading={eager ? 'eager' : undefined}
        className="object-cover"
      />
    </span>
  );
}
