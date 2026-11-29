import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { ARTWORK, SPIRAL } from './orbit-layout';

const ASPECT = ARTWORK.width / ARTWORK.height;
const BOX_WIDTH = `max(${ARTWORK.overscan * 100}cqw, ${ARTWORK.overscan * ASPECT * 100}cqh)`;
/** Where the artwork lands: it covers the hero and stays centred. */
const BOX = {
  width: BOX_WIDTH,
  height: `calc(${BOX_WIDTH} / ${ASPECT})`,
  left: `calc(50cqw - ${BOX_WIDTH} / 2)`,
  top: `calc(50cqh - ${BOX_WIDTH} / ${ASPECT} / 2)`,
};

/**
 * The galaxy artwork. It is the first paint and the fallback, and the 3D scene reuses the same
 * download as its texture. Placed as `artworkRect` describes.
 */
export function HeroBackdrop({ image, horizon }: { image: FileRef; horizon: FileRef }) {
  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      <Image
        data-hero-backdrop=""
        src={image.url}
        alt=""
        width={image.width ?? ARTWORK.width}
        height={image.height ?? ARTWORK.height}
        // Early, but behind the logo, which is the largest paint.
        loading="eager"
        quality={85}
        // On upright screens the artwork is about 180vh wide. Dense phone screens ask for a little
        // less than their full density, which still looks sharp and keeps mobile data sensible.
        sizes="(max-aspect-ratio: 11/10) and (min-resolution: 2.5dppx) 110vh, (max-aspect-ratio: 11/10) and (min-resolution: 1.5dppx) 130vh, (max-aspect-ratio: 11/10) 180vh, 106vw"
        className="absolute max-w-none"
        style={BOX}
      />
      {/* The heart of the spiral, where the page's rocket sets off from (shared/ui/flight-craft.tsx). */}
      <span className="absolute" style={BOX}>
        <span data-galaxy-core="" className="absolute size-0" style={{ left: `${SPIRAL.x * 100}%`, top: `${SPIRAL.y * 100}%` }} />
      </span>
      {/* Shown on upright screens only. The 3D scene downloads it everywhere, so it loads early. */}
      <Image
        src={horizon.url}
        alt=""
        width={horizon.width ?? 1050}
        height={horizon.height ?? 466}
        unoptimized
        loading="eager"
        className="absolute bottom-0 left-0 hidden h-auto w-[125%] max-w-none [@media(max-aspect-ratio:11/10)]:block"
      />
    </div>
  );
}
