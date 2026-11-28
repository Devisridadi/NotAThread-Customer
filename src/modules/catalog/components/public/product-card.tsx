import type { Product } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { formatInr } from '@/shared/lib/format';
import { Media } from '@/shared/ui/media';

export const TYPE_LABELS: Record<FulfilmentType, string> = {
  ready_made: 'Ready-made',
  made_to_order: 'Made to order',
  quotation_only: 'Quotation only',
};

export function priceLabel(product: Product): string {
  if (product.fulfilmentType === 'quotation_only' || product.variants.length === 0) return 'Price on quotation';
  const prices = product.variants.map((variant) => variant.pricePaise);
  const lowest = Math.min(...prices);
  return lowest === Math.max(...prices) ? formatInr(lowest) : `From ${formatInr(lowest)}`;
}

/** `eager` is for a card that is on screen at first paint. */
export function ProductCard({ product, tone = 0, eager = false }: { product: Product; tone?: number; eager?: boolean }) {
  return (
    <Link
      href={routes.products.detail(product.slug)}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand hover:shadow-lg"
    >
      <Media
        image={product.images[0] ?? null}
        tone={tone}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-square w-full"
        decorative
        eager={eager}
      />
      <span className="flex flex-1 flex-col items-start gap-2 p-5">
        <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-text-muted">
          {TYPE_LABELS[product.fulfilmentType]}
        </span>
        <span className="font-display text-2xl font-semibold text-brand">{product.name}</span>
        <span className="mt-auto text-base font-semibold">{priceLabel(product)}</span>
      </span>
    </Link>
  );
}
