import type { FileRef } from '@nat/contracts/entities';

const CUTOUTS = '/images/collections/';

/** Width and height of each cut-out file. */
const CUTOUT_SIZES = {
  'frame-bow-mirror': [1115, 1147],
  'frame-jersey-seven': [974, 1400],
  'mini-game-pads': [1400, 428],
  'mini-panda-holder': [1400, 708],
  'rug-biscuit': [1400, 732],
  'rug-web-hero': [1206, 1232],
  'wedding-monogram': [1400, 889],
} as const;

/** Local stand-in for uploaded images. Files live in public/images/photos. */
export function photo(name: string, width: number, height: number, alt: string): FileRef {
  return { id: `photo-${name}`, url: `/images/photos/${name}.jpg`, mimeType: 'image/jpeg', width, height, alt };
}

/** A single piece on a transparent background. Files live in public/images/collections. */
export function cutout(name: keyof typeof CUTOUT_SIZES, alt: string): FileRef {
  const [width, height] = CUTOUT_SIZES[name];
  return { id: `cutout-${name}`, url: `${CUTOUTS}${name}.webp`, mimeType: 'image/webp', width, height, alt };
}

/** Cut-outs are shown whole; photographs may be cropped to fill their box. */
export function isCutout(image: FileRef): boolean {
  return image.transparent === true || image.url.startsWith(CUTOUTS);
}

/**
 * Every size an uploaded picture has, for `srcSet`, or null when there is only one. The copies are
 * made by the backend (encode-image.ts): their longest side is 320 or 800, and never enlarged.
 */
export function photoSrcSet(image: FileRef): string | null {
  const { url, width, height, thumbUrl, mediumUrl } = image;
  if (!width || !height || (!thumbUrl && !mediumUrl)) return null;
  const longest = Math.max(width, height);
  const widths = new Map<number, string>();
  const add = (address: string | undefined, side: number) => {
    const wide = Math.max(1, Math.round((width * Math.min(side, longest)) / longest));
    // For a small upload the copies are as large as the original; the first one is enough.
    if (address && !widths.has(wide)) widths.set(wide, address);
  };
  add(thumbUrl, 320);
  add(mediumUrl, 800);
  add(url, longest);
  return [...widths].map(([wide, address]) => `${address} ${wide}w`).join(', ');
}
