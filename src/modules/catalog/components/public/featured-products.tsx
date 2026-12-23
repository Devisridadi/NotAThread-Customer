import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { Collection, Product } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatInr } from '@/shared/lib/format';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { Reveal } from '@/shared/ui/reveal';
import { SectionHeading } from '@/shared/ui/section-heading';
import { BUTTON_LINE, BUTTON_SAND, SECTION_SPACE, SERIF, SHELL, TEXT_LINK } from '@/shared/ui/theme';

/*
 * Each piece floats on a soft halo and lifts a little when its card is hovered or a link in it has
 * keyboard focus. Only `transform` and `opacity` change, so the movement stays smooth on weak
 * graphics chips; reduced motion turns the transition off (globals.css).
 */
const FLOAT =
  'relative transition-transform duration-500 ease-standard group-hover:-translate-y-1.5 group-focus-within:-translate-y-1.5';

function Halo() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-4 -inset-y-[8%] rounded-full opacity-75 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-peach)_20%,transparent),color-mix(in_srgb,var(--color-hero-lavender)_16%,transparent)_50%,transparent)]"
    />
  );
}

/** The small pictures take turns: arch, circle, square. */
const SHAPES = ['rounded-b-md rounded-t-full', 'rounded-full', 'rounded-md'] as const;

/** A stand-in shown while the backend cannot be reached: no price, and no page of its own. */
const SAMPLE = 'built-in-';
const isSample = (product: Product) => product.id.startsWith(SAMPLE);

/** A sample names its collection by web address, because the shop's own collections have other ids. */
const collectionOf = (product: Product, collections: Collection[]) =>
  collections.find((item) => item.id === product.collectionId || (isSample(product) && `${SAMPLE}${item.slug}` === product.collectionId));

function priceLabel(product: Product): string {
  if (isSample(product)) return 'Sample piece';
  if (product.fulfilmentType === 'quotation_only' || product.variants.length === 0) return 'Price on quotation';
  const prices = product.variants.map((variant) => variant.pricePaise);
  const lowest = Math.min(...prices);
  return lowest === Math.max(...prices) ? formatInr(lowest) : `From ${formatInr(lowest)}`;
}

function availability(product: Product): string {
  if (product.fulfilmentType === 'made_to_order') return 'Made to order';
  if (product.fulfilmentType === 'quotation_only') return 'Quotation only';
  return product.variants.some((variant) => variant.inStock) ? 'Ready-made · In stock' : 'Ready-made · Sold out';
}

function Action({ product, collection, className }: { product: Product; collection: string | undefined; className: string }) {
  if (isSample(product)) {
    return (
      <Link href={collection ? routes.collections.detail(collection) : routes.products.list()} className={className}>
        {collection ? 'View collection' : 'Visit the shop'}
        <span className="sr-only">: {product.name}</span>
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    );
  }
  const quote = product.fulfilmentType === 'quotation_only';
  return (
    <Link
      href={quote ? routes.customOrders.new() : routes.products.detail(product.slug)}
      className={className}
    >
      {quote ? 'Request a quotation' : 'View product'}
      <span className="sr-only">: {product.name}</span>
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

interface FeaturedProductsProps {
  products: Product[];
  collections: Collection[];
  heading: Heading;
}

export function FeaturedProducts({ products, collections, heading }: FeaturedProductsProps) {
  const [first, ...rest] = products;
  const category = (product: Product) => collectionOf(product, collections)?.name;
  const slugOf = (product: Product) => collectionOf(product, collections)?.slug;
  const meta = (product: Product) => [category(product), availability(product)].filter(Boolean).join(' · ');

  return (
    <section id="featured" aria-labelledby="featured-title" className={SECTION_SPACE}>
      <div className={SHELL}>
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="featured-title" heading={heading} />
          <Link href={routes.products.list()} className={BUTTON_LINE}>
            Shop all pieces
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {!first ? (
          <p className="mt-12 text-hero-sand/90">Featured pieces will appear here soon.</p>
        ) : (
          <ul className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-12">
            <li className={`min-w-0 lg:row-span-3 ${rest.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
              <Reveal>
                <article className="group flex flex-col gap-6">
                  <div className={FLOAT}>
                    <Halo />
                    <PhotoFrame
                      image={first.images[0] ?? null}
                      sizes="(min-width: 1024px) 46rem, 100vw"
                      className="h-72 w-full rounded-md sm:h-[clamp(18rem,62vh,33rem)]"
                      decorative
                    />
                  </div>
                  <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
                    <div className="flex flex-col gap-1.5">
                      <p className="text-sm text-hero-sand/90">{meta(first)}</p>
                      <h3 className={`${SERIF} text-4xl leading-tight`}>{first.name}</h3>
                      <p className="text-lg font-semibold">{priceLabel(first)}</p>
                    </div>
                    <Action product={first} collection={slugOf(first)} className={`${BUTTON_SAND} shrink-0`} />
                  </div>
                </article>
              </Reveal>
            </li>
            {rest.map((product, index) => (
              <li key={product.id} className="min-w-0 border-t border-hero-lavender/35 pt-10 lg:col-span-5 lg:border-t-0 lg:pt-0 lg:[&:nth-child(n+3)]:border-t lg:[&:nth-child(n+3)]:pt-10">
                <Reveal delayMs={index * 80}>
                  <article className="group flex flex-col items-start gap-6 min-[420px]:flex-row min-[420px]:items-center">
                    <div className={`shrink-0 ${FLOAT}`}>
                      <Halo />
                      <PhotoFrame
                        image={product.images[0] ?? null}
                        sizes="(min-width: 640px) 16rem, 24rem"
                        className={`size-44 ${SHAPES[index % SHAPES.length]}`}
                        imageClassName="object-[center_62%]"
                        decorative
                      />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="text-sm text-hero-sand/90">{meta(product)}</p>
                      <h3 className={`${SERIF} text-[1.75rem] leading-tight`}>{product.name}</h3>
                      <p className="font-semibold">{priceLabel(product)}</p>
                      <Action product={product} collection={slugOf(product)} className={`${TEXT_LINK} self-start`} />
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 62 ---
//       // A quotation request needs an account, so a visitor signs in first.
//       href={quote ? routes.auth.loginThen(routes.customOrders.new()) : routes.products.detail(product.slug)}
