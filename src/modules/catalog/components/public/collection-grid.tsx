import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { Collection, FileRef } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { Reveal } from '@/shared/ui/reveal';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SERIF, SHELL, TEXT_LINK } from '@/shared/ui/theme';

/** Each collection has its own shape. The order here is the order on the page. */
const ORDER = ['wide', 'arch', 'circle', 'orbit', 'tall'] as const;
type Shape = (typeof ORDER)[number];

const SHAPES: Record<string, Shape> = {
  wedding: 'wide',
  'custom-frames': 'arch',
  'pet-portraits': 'circle',
  'mini-crafts': 'orbit',
  'custom-rugs': 'tall',
};

/** Collections the admin adds later use the tall shape. */
const shapeOf = (collection: Collection): Shape => SHAPES[collection.slug] ?? 'tall';

const SPANS: Record<Shape, string> = {
  arch: 'lg:col-span-5',
  wide: 'sm:self-center lg:col-span-7 lg:self-start lg:pt-16',
  circle: 'lg:col-span-4',
  orbit: 'lg:col-span-4 lg:pt-16',
  tall: 'lg:col-span-4',
};

const ZOOM = 'transition-transform duration-700 ease-standard group-hover:scale-[1.04]';
const HALF = '(min-width: 640px) 50vw, 100vw';
const SQUARE = 'relative mx-auto block aspect-square w-full max-w-[24rem]';

/** Where a cut-out sits inside each shape, clear of its curved edges. */
const STAGES: Record<Shape, { box: string; inner: string }> = {
  wide: { box: 'relative block aspect-[4/3] w-full lg:aspect-auto lg:h-[clamp(18rem,56vh,31rem)]', inner: 'inset-[4%]' },
  arch: {
    box: 'relative block h-[clamp(22rem,66vh,36rem)] w-full rounded-b-md rounded-t-full border border-hero-peach/45',
    inner: 'inset-x-[14%] bottom-[5%] top-[17%]',
  },
  circle: { box: SQUARE, inner: 'inset-[10%]' },
  orbit: { box: SQUARE, inner: 'inset-[7%]' },
  tall: { box: SQUARE, inner: 'inset-[7%]' },
};

/** The ring drawn around a floating cut-out, as in the hero. The arch has its own border instead. */
const TILTS: Partial<Record<Shape, number>> = { wide: -9, circle: 24, orbit: -18, tall: 16 };

/** A cut-out floating whole on a soft glow. A gradient, not a filter, so scrolling stays smooth. */
function Floating({ image, shape, sizes }: { image: FileRef; shape: Shape; sizes: string }) {
  const { box, inner } = STAGES[shape];
  const tilt = TILTS[shape];

  return (
    <span className={box}>
      <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-lavender)_38%,transparent),transparent)]" />
      {tilt !== undefined && (
        <svg aria-hidden="true" viewBox="0 0 400 400" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
          <ellipse cx="200" cy="200" rx="206" ry="118" transform={`rotate(${tilt} 200 200)`} className="stroke-hero-peach" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <span className={`absolute ${inner}`}>
        <Image src={image.url} alt={image.alt ?? ''} fill sizes={sizes} className={`object-contain ${ZOOM}`} />
      </span>
    </span>
  );
}

function Artwork({ collection, shape, planet }: { collection: Collection; shape: Shape; planet: FileRef }): ReactNode {
  const { image } = collection;

  if (image && isCutout(image)) {
    return <Floating image={image} shape={shape} sizes={shape === 'wide' ? '(min-width: 1024px) 44rem, 100vw' : HALF} />;
  }

  if (shape === 'arch') {
    return (
      <span className="block rounded-b-md rounded-t-full border border-hero-peach/45 p-2.5 sm:p-3">
        <PhotoFrame
          image={image}
          sizes="(min-width: 1024px) 46rem, (min-width: 640px) 70vw, 140vw"
          className="h-[clamp(22rem,66vh,36rem)] w-full rounded-b-sm rounded-t-full"
          imageClassName={ZOOM}
        />
      </span>
    );
  }

  if (shape === 'wide') {
    return (
      <span className="relative block">
        <PhotoFrame
          image={image}
          sizes="(min-width: 1024px) 56rem, (min-width: 640px) 80vw, 140vw"
          className="h-[clamp(18rem,56vh,31rem)] w-full rounded-md"
          imageClassName={ZOOM}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 700 500"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -left-[5%] -top-[8%] h-[116%] w-[110%] overflow-visible text-hero-peach"
        >
          <ellipse cx="350" cy="250" rx="348" ry="200" transform="rotate(-9 350 250)" fill="none" stroke="currentColor" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
    );
  }

  if (shape === 'circle') {
    return (
      <span className={SQUARE}>
        <PhotoFrame
          image={image}
          sizes={HALF}
          className="absolute! inset-5 rounded-full shadow-[0_0_60px_color-mix(in_srgb,var(--color-hero-lavender)_45%,transparent)]"
          imageClassName={`object-[center_62%] ${ZOOM}`}
        />
        <svg aria-hidden="true" viewBox="0 0 400 400" className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
          <circle cx="200" cy="200" r="198" className="stroke-hero-lavender" strokeOpacity="0.5" />
          <ellipse cx="200" cy="200" rx="214" ry="68" transform="rotate(24 200 200)" className="stroke-hero-peach" strokeOpacity="0.45" />
        </svg>
      </span>
    );
  }

  if (shape === 'orbit') {
    return (
      <span className={`${SQUARE} bg-[radial-gradient(circle,var(--color-hero-plum),transparent_70%)]`}>
        {image ? (
          <PhotoFrame image={image} sizes={HALF} className="absolute! inset-12 rounded-full" imageClassName={ZOOM} />
        ) : (
          <>
            <Image
              src={planet.url}
              alt=""
              width={planet.width ?? 234}
              height={planet.height ?? 234}
              sizes="12rem"
              className={`absolute left-1/4 top-1/4 h-auto w-1/2 ${ZOOM}`}
            />
            <span className="absolute inset-x-0 bottom-5 text-center text-[0.7rem] uppercase tracking-[0.18em] text-hero-sand/90">
              Photograph coming soon
            </span>
          </>
        )}
        <svg aria-hidden="true" viewBox="0 0 384 384" className="pointer-events-none absolute inset-0 size-full text-hero-peach" fill="none">
          <ellipse cx="192" cy="192" rx="184" ry="62" transform="rotate(-18 192 192)" stroke="currentColor" strokeOpacity="0.55" />
        </svg>
      </span>
    );
  }

  return (
    <PhotoFrame
      image={image}
      sizes={HALF}
      className="h-[clamp(22rem,62vh,30rem)] w-full rounded-md rounded-tr-[7.5rem]"
      imageClassName={ZOOM}
    />
  );
}

interface CollectionGridProps {
  collections: Collection[];
  heading: Heading;
  /** Stands in for a collection that has no photograph yet. */
  planet: FileRef;
}

export function CollectionGrid({ collections, heading, planet }: CollectionGridProps) {
  const ordered = [...collections].sort((a, b) => ORDER.indexOf(shapeOf(a)) - ORDER.indexOf(shapeOf(b)));

  return (
    <section id="collections" aria-labelledby="collections-title" className={`relative overflow-clip ${SECTION_SPACE}`}>
      {/* Carries the black at the foot of the hero into the sky. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-hero-black to-transparent" />
      <div className={`relative ${SHELL}`}>
        <SectionHeading id="collections-title" heading={heading} centred />
        {ordered.length === 0 ? (
          <p className="mt-12 text-center text-hero-sand/90">Collections will appear here soon.</p>
        ) : (
          <ul className="mt-14 grid items-start gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-12">
            {ordered.map((collection, index) => {
              const shape = shapeOf(collection);
              const centred = shape === 'arch' || shape === 'circle' || shape === 'orbit' || shape === 'tall';
              return (
                // An odd last card spans both columns on tablets, so no gap is left.
                <li key={collection.id} className={`min-w-0 sm:max-lg:last:odd:col-span-2 ${SPANS[shape]}`}>
                  <Reveal delayMs={(index % 3) * 80}>
                    <Link href={routes.collections.detail(collection.slug)} className="group flex flex-col gap-5">
                      <Artwork collection={collection} shape={shape} planet={planet} />
                      <span
                        className={`flex flex-col gap-1.5 ${shape === 'wide' ? 'items-start pt-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4' : ''} ${centred ? 'items-center text-center' : ''}`}
                      >
                        <span className="flex flex-col gap-1.5">
                          <span className={`${SERIF} text-4xl`}>{collection.name}</span>
                          <span className="max-w-sm text-sm leading-relaxed text-hero-sand/90">{collection.description}</span>
                        </span>
                        <span className={TEXT_LINK}>
                          Explore collection
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
