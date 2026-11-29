import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import Link from 'next/link';
import { isCutout } from '@/shared/lib/photos';
import { PlaceholderArt } from '@/shared/ui/placeholder-art';

/** "1 piece" or "3 pieces". */
export const pieceCount = (count: number) => (count === 1 ? '1 piece' : `${count} pieces`);

interface ShopTileProps {
  href: string;
  name: string;
  image: FileRef | null;
  /** Lines under the name. */
  details: string[];
  /** Position in the grid. The first pictures load at once. */
  index: number;
}

/** A collection or subcollection to choose: its picture and name. The whole card is the link. */
export function ShopTile({ href, name, image, details, index }: ShopTileProps) {
  return (
    <Link
      href={href}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand"
    >
      <span className="relative block aspect-[4/3] border-b border-border">
        {image ? (
          <span className={`absolute ${isCutout(image) ? 'inset-[8%]' : 'inset-3 overflow-hidden rounded-2xl'}`}>
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 90vw"
              loading={index < 4 ? 'eager' : undefined}
              className={isCutout(image) ? 'object-contain' : 'object-cover'}
            />
          </span>
        ) : (
          <PlaceholderArt tone={index} className="absolute inset-0" />
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
        <span className="font-display text-2xl font-semibold text-brand">{name}</span>
        {details.map((line) => (
          <span key={line} className="text-sm text-text-muted">
            {line}
          </span>
        ))}
      </span>
    </Link>
  );
}

export const TILE_GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4 sm:gap-5';
