import type { FileRef } from '@nat/contracts/entities';

/** Local stand-in for an uploaded file. `path` is relative to public/images. */
export function localImage(path: string, width: number, height: number, alt: string): FileRef {
  const extension = path.slice(path.lastIndexOf('.') + 1);
  const mimeType = `image/${extension === 'jpg' ? 'jpeg' : extension}`;
  return { id: `image-${path}`, url: `/images/${path}`, mimeType, width, height, alt };
}
