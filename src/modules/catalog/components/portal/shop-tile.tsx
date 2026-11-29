import type { FileRef } from '@nat/contracts/entities';
import { ArrowRight } from 'lucide-react';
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
  /** A word shown over the picture on hover or keyboard focus, and always on touch screens. */
  action: string;
  selected: boolean;
}

/** A collection to choose: its picture and name. The whole card is the link. */
export function ShopTile({ href, name, image, details, action, selected }: ShopTileProps) {
  return (
    <Link
      href={href}
      aria-current={selected ? 'true' : undefined}
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-surface transition hover:border-brand focus-visible:border-brand ${
        selected ? 'border-brand ring-2 ring-brand' : 'border-border'
      }`}
    >
      <span className="relative block aspect-[4/3] border-b border-border">
        {image ? (
          <span className={`absolute ${isCutout(image) ? 'inset-[8%]' : 'inset-3 overflow-hidden rounded-2xl'}`}>
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(min-width: 1280px) 18vw, (min-width: 768px) 30vw, 50vw"
              // The cards are at the top of the shop.
              loading="eager"
              className={isCutout(image) ? 'object-contain' : 'object-cover'}
            />
          </span>
        ) : (
          <PlaceholderArt tone={0} className="absolute inset-0" />
        )}
        {/* Decoration: the card's name already says where it leads. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-brand/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:items-end [@media(hover:none)]:justify-end [@media(hover:none)]:bg-transparent [@media(hover:none)]:p-2 [@media(hover:none)]:opacity-100"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-contrast shadow-lg [@media(hover:none)]:gap-1 [@media(hover:none)]:px-3 [@media(hover:none)]:py-1.5 [@media(hover:none)]:text-xs">
            {action}
            <ArrowRight className="size-4" />
          </span>
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
        <span className="font-display text-xl font-semibold text-brand sm:text-2xl">{name}</span>
        {details.map((line) => (
          <span key={line} className="text-sm text-text-muted">
            {line}
          </span>
        ))}
      </span>
    </Link>
  );
}
