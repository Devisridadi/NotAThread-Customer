/** A picture named by the page content: an uploaded one, or one that ships with the website. */
import type { PictureRef } from '@nat/contracts/content/site';
import type { FileRef } from '@nat/contracts/entities';

/** Width and height of the built-in pictures that components size by their figures. */
const SIZES: Record<string, [number, number]> = {
  'collections/frame-bow-mirror.webp': [1115, 1147],
  'collections/frame-jersey-seven.webp': [974, 1400],
  'collections/mini-game-pads.webp': [1400, 428],
  'collections/mini-panda-holder.webp': [1400, 708],
  'collections/rug-biscuit.webp': [1400, 732],
  'collections/rug-web-hero.webp': [1206, 1232],
  'collections/wedding-monogram.webp': [1400, 889],
  'photos/detail-pet.jpg': [1000, 1100],
};

export const pictureSrc = (picture: PictureRef): string => picture.url ?? (picture.path ? `/images/${picture.path}` : '');

export function toFile(picture: PictureRef, alt = picture.alt): FileRef {
  const known = picture.path ? SIZES[picture.path] : undefined;
  return {
    id: picture.fileId ?? picture.path ?? 'picture',
    url: pictureSrc(picture),
    mimeType: 'image/webp',
    width: picture.width ?? known?.[0] ?? null,
    height: picture.height ?? known?.[1] ?? null,
    alt,
    ...(picture.cutout ? { transparent: true } : {}),
  };
}
