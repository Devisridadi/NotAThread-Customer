import type { FileRef } from '@nat/contracts/entities';

/** Local stand-in for uploaded images. Files live in public/images/photos. */
export function photo(name: string, width: number, height: number, alt: string): FileRef {
  return { id: `photo-${name}`, url: `/images/photos/${name}.jpg`, mimeType: 'image/jpeg', width, height, alt };
}
