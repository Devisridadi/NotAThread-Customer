import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { preconnect } from 'react-dom';
import { photoSrcSet } from '@/shared/lib/photos';

interface PhotoProps {
  image: FileRef;
  alt: string;
  /** How wide the picture is drawn. The browser picks the smallest copy that is sharp at that width. */
  sizes: string;
  className?: string;
  /** Draws the picture in its own shape instead of filling the box. The numbers are used when its size is not known. */
  natural?: { width: number; height: number };
  /** For a picture that is on screen at first paint. The others load when the page is ready. */
  eager?: boolean;
  /** Only for the hero image. */
  preload?: boolean;
  draggable?: boolean;
}

/**
 * A picture, filling its box unless `natural` is set. An uploaded one already has small copies near the visitor, so it is sent
 * from there; next/image would send the full-size original. Pictures that ship with the site use next/image.
 */
export function Photo({ image, alt, sizes, className, natural, eager = false, preload = false, draggable }: PhotoProps) {
  const srcSet = photoSrcSet(image);
  const shape = natural && { width: image.width ?? natural.width, height: image.height ?? natural.height };
  const remote = image.url.startsWith('https://');
  // next/image asks Supabase for a resized copy of a remote picture, which the free plan refuses (403).
  if (!srcSet && !remote) {
    return (
      <Image src={image.url} alt={alt} {...(shape ?? { fill: true })} sizes={sizes} preload={preload} loading={eager ? 'eager' : undefined} draggable={draggable} className={className} />
    );
  }
  if (remote) preconnect(new URL(image.url).origin);
  const now = eager || preload;
  return (
    // `loading` and `sizes` come before `src`, so no browser starts the wrong download.
    <img
      alt={alt}
      loading={now ? 'eager' : 'lazy'}
      fetchPriority={preload ? 'high' : undefined}
      decoding="async"
      sizes={sizes}
      srcSet={srcSet ?? undefined}
      src={image.mediumUrl ?? image.url}
      {...shape}
      draggable={draggable}
      className={shape ? className : `absolute inset-0 size-full ${className ?? ''}`}
    />
  );
}
