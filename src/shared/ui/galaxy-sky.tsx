'use client';

import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { useEffect, useState } from 'react';

/**
 * The hero's galaxy, held still behind the whole landing page while the sections scroll over it.
 * It sits on its own layer, so scrolling moves the content without redrawing the sky. The parent
 * must be `isolate`. The height ignores mobile browser bars, so the picture does not jump.
 *
 * The hero covers it at first, so it is fetched only once the page has loaded and never competes
 * with the logo.
 */
export function GalaxySky({ image }: { image: FileRef }) {
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    let timer = 0;
    const fetchSky = () => {
      timer = window.setTimeout(() => setWanted(true));
    };
    if (document.readyState === 'complete') fetchSky();
    else window.addEventListener('load', fetchSky, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', fetchSky);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh [transform:translateZ(0)]">
      {wanted && (
        <Image
          src={image.url}
          alt=""
          fill
          loading="eager"
          quality={65}
          sizes="(max-aspect-ratio: 11/10) 180vh, 100vw"
          // Upright screens see a slice: this one keeps the bright arm of the galaxy in view.
          className="object-cover [@media(max-aspect-ratio:11/10)]:object-[68%_center]"
        />
      )}
    </div>
  );
}
