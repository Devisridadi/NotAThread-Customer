import type { FileRef } from '@nat/contracts/entities';

const CUTOUTS = '/images/collections/';

/** Local stand-in for uploaded images. Files live in public/images/photos. */
export function photo(name: string, width: number, height: number, alt: string): FileRef {
  return { id: `photo-${name}`, url: `/images/photos/${name}.jpg`, mimeType: 'image/jpeg', width, height, alt };
}

/** A single piece on a transparent background. Files live in public/images/collections. */
export function cutout(name: string, width: number, height: number, alt: string): FileRef {
  return { id: `cutout-${name}`, url: `${CUTOUTS}${name}.webp`, mimeType: 'image/webp', width, height, alt };
}

/** Cut-outs are shown whole; photographs may be cropped to fill their box. */
export function isCutout(image: FileRef): boolean {
  return image.url.startsWith(CUTOUTS);
}
