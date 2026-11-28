import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';

/**
 * The hero's galaxy behind a section. It asks for the same file as the hero, so it costs no extra
 * download. Shading is done with plain overlays, which are cheap to scroll.
 */
export function GalaxyBackdrop({ image, className = '' }: { image: FileRef; className?: string }) {
  return (
    <Image
      src={image.url}
      alt=""
      fill
      quality={65}
      sizes="(max-aspect-ratio: 11/10) 180vh, 106vw"
      className={`pointer-events-none object-cover ${className}`}
    />
  );
}
