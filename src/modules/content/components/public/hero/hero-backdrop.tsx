import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { BACKDROP } from './orbit-layout';

interface HeroBackdropProps {
  image: FileRef;
  focus: { x: number; y: number };
}

/**
 * The galaxy photograph. It is the first paint and the fallback, and the 3D scene reuses the
 * same download as its texture. Placed so `focus` sits behind the logo at any screen shape.
 */
export function HeroBackdrop({ image, focus }: HeroBackdropProps) {
  const width = image.width ?? 16;
  const height = image.height ?? 9;
  const aspect = width / height;
  const boxWidth = `max(${BACKDROP.overscanX * 100}cqw, ${BACKDROP.overscanY * aspect * 100}cqh)`;

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      <Image
        data-hero-backdrop=""
        src={image.url}
        alt=""
        width={width}
        height={height}
        loading="eager"
        // The logo is the largest paint, so it downloads first.
        fetchPriority="low"
        quality={65}
        // Soft artwork: on tall screens a smaller file than the box needs keeps mobile data low.
        sizes="(orientation: portrait) 80vh, 106vw"
        className="absolute max-w-none"
        style={{
          width: boxWidth,
          height: `calc(${boxWidth} / ${aspect})`,
          left: `calc(${BACKDROP.anchorX * 100}cqw - ${boxWidth} * ${focus.x})`,
          top: `calc(${BACKDROP.anchorY * 100}cqh - ${boxWidth} / ${aspect} * ${focus.y})`,
        }}
      />
    </div>
  );
}
