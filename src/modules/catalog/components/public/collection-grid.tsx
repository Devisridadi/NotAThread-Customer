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

/** The room each shape gives a cut-out. */
const STAGES: Record<Shape, string> = {
  wide: 'relative block aspect-[4/3] w-full lg:aspect-auto lg:h-[clamp(18rem,56vh,31rem)]',
  arch: 'relative block h-[clamp(22rem,66vh,36rem)] w-full',
  circle: SQUARE,
  orbit: SQUARE,
  tall: SQUARE,
};

/*
 * Each collection is a small world: a soft planet glow behind the piece and a faint tilted orbit.
 * Plain gradients and one SVG ellipse, so nothing is redrawn while scrolling. The glow brightens
 * on hover and keyboard focus.
 */
const GLOW =
  'pointer-events-none absolute inset-[6%] rounded-full opacity-70 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 ' +
  'bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-lavender)_42%,transparent),color-mix(in_srgb,var(--color-hero-plum)_70%,transparent)_55%,transparent)]';

function World() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span className={GLOW} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full overflow-visible">
        <ellipse
          cx="50"
          cy="56"
          rx="49"
          ry="13"
          transform="rotate(-8 50 56)"
          stroke="var(--thread)"
          strokeOpacity="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

/** A cut-out shown whole, floating in its own small world. */
function Floating({ image, shape, sizes }: { image: FileRef; shape: Shape; sizes: string }) {
  return (
    <span className={STAGES[shape]}>
      <World />
      <span className="absolute inset-[4%]">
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
      <PhotoFrame
        image={image}
        sizes="(min-width: 1024px) 46rem, (min-width: 640px) 70vw, 140vw"
        className="h-[clamp(22rem,66vh,36rem)] w-full rounded-b-md rounded-t-full"
        imageClassName={ZOOM}
      />
    );
  }

  if (shape === 'wide') {
    return (
      <PhotoFrame
        image={image}
        sizes="(min-width: 1024px) 56rem, (min-width: 640px) 80vw, 140vw"
        className="h-[clamp(18rem,56vh,31rem)] w-full rounded-md"
        imageClassName={ZOOM}
      />
    );
  }

  if (shape === 'circle') {
    return (
      <span className={SQUARE}>
        <PhotoFrame
          image={image}
          sizes={HALF}
          className="absolute! inset-5 rounded-full"
          imageClassName={`object-[center_62%] ${ZOOM}`}
        />
      </span>
    );
  }

  if (shape === 'orbit') {
    return (
      <span className={SQUARE}>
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
                        className={`flex flex-col gap-3 ${shape === 'wide' ? 'items-start pt-4' : ''} ${centred ? 'items-center text-center' : ''}`}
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
