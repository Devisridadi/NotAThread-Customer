import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { Collection, FileRef } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { Reveal } from '@/shared/ui/reveal';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

/** The order along the rail. Collections the admin adds later hang at the end. */
const ORDER = ['wedding', 'custom-frames', 'pet-portraits', 'mini-crafts', 'custom-rugs'];
const rank = (collection: Collection) => {
  const index = ORDER.indexOf(collection.slug);
  return index === -1 ? ORDER.length : index;
};

const SIZES = '(min-width: 1024px) 15rem, 13rem';

/** Tags are small, so "Custom Rugs" reads as "Rugs"; the full name shows on hover. */
const tagOf = (name: string) => name.replace(/^custom\s+/i, '');

/** Every piece gets the same box, so they hang in an even row like clothes on a rail. */
const BOX = 'relative block h-[clamp(13rem,30vh,17rem)] w-full';

function Piece({ collection, planet }: { collection: Collection; planet: FileRef }) {
  const { image } = collection;
  if (!image || isCutout(image)) {
    return (
      <span className={`${BOX} drop-shadow-[0_18px_22px_rgb(0_0_0/0.5)]`}>
        <Image
          src={(image ?? planet).url}
          alt={image?.alt ?? ''}
          fill
          sizes={SIZES}
          className={`object-contain object-top ${image ? '' : 'p-[18%]'}`}
        />
      </span>
    );
  }
  return (
    <span className={BOX}>
      <PhotoFrame
        image={image}
        sizes={SIZES}
        className="mx-auto h-full w-[82%] rounded-sm shadow-[0_18px_30px_-12px_rgb(0_0_0/0.6)]"
      />
    </span>
  );
}

/** A wooden hanger seen from the front. It turns with its piece, so side-on it is a thin block. */
function Hanger() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 22" className="mx-auto block w-[70%]">
      <defs>
        <linearGradient id="rail-wood" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d9b48f" />
          <stop offset="1" stopColor="#9c7352" />
        </linearGradient>
      </defs>
      <path d="M50 1 L97 17 Q99 21 95 21 L5 21 Q1 21 3 17 Z" fill="url(#rail-wood)" stroke="#6e4f38" strokeWidth="0.8" />
    </svg>
  );
}

/** The wire hook over the rod. It never turns. */
function Hook() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 30" className="relative z-10 -mt-3 block h-[1.9rem] w-5" fill="none">
      <path d="M10 30 V14 C10 4 2 4 3 11" stroke="#d8d8dc" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

interface CollectionGridProps {
  collections: Collection[];
  heading: Heading;
  /** Stands in for a collection that has no photograph yet. */
  planet: FileRef;
}

/*
 * The collections hang side-on from a chrome rod like clothes on a shop rail, each on a hook and a
 * wooden hanger with a name tag. Hovering or focusing one turns it to face the front and shows its
 * details under the rail (rules in globals.css).
 * All motion is CSS (globals.css), so nothing runs in JavaScript while scrolling. Narrow screens
 * scroll the rail sideways.
 */
export function CollectionGrid({ collections, heading, planet }: CollectionGridProps) {
  const ordered = [...collections].sort((a, b) => rank(a) - rank(b));

  return (
    <section id="collections" aria-labelledby="collections-title" className={`relative overflow-clip ${SECTION_SPACE}`}>
      <div className={`relative ${SHELL}`}>
        <SectionHeading id="collections-title" heading={heading} centred />
        {ordered.length === 0 ? (
          <p className="mt-12 text-center text-hero-sand/90">Collections will appear here soon.</p>
        ) : (
          <Reveal className="mt-14">
            <div className="-mx-5 overflow-x-auto px-5 pb-6 [scrollbar-width:thin] sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0">
              <div className="relative mx-auto w-max min-w-full lg:w-[min(62rem,100%)] lg:min-w-0">
                {/* A chrome rod held by a bracket at each end. */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 flex items-center">
                  <span data-rail-bracket className="h-7 w-3.5 shrink-0 rounded-[3px]" />
                  <span data-rail-rod className="h-2.5 flex-1 rounded-full" />
                  <span data-rail-bracket className="h-7 w-3.5 shrink-0 rounded-[3px]" />
                </span>
                <ul
                  data-rail-list
                  style={{ '--rail-open': 'clamp(12rem,17vw,15rem)' } as CSSProperties}
                  className="relative flex items-start justify-center gap-4 px-14 pb-6 pt-3 [@media(hover:hover)]:pb-48 lg:px-20"
                >
                  {ordered.map((collection, index) => {
                    const sway = {
                      '--sway-time': `${5.5 + (index % 3) * 0.9}s`,
                      '--sway-delay': `${-index * 1.3}s`,
                    } as CSSProperties;
                    return (
                      <li key={collection.id} data-rail-item className="shrink-0">
                        <Link
                          href={routes.collections.detail(collection.slug)}
                          className="flex flex-col items-center rounded-md outline-offset-4"
                        >
                          <span data-rail-swing style={sway} className="relative flex w-full flex-col items-center [perspective:900px]">
                            <Hook />
                            {/* A tag on the shoulder, like a price tag, facing the viewer. */}
                            <span
                              data-rail-tag
                              aria-hidden="true"
                              className="absolute left-[calc(50%+0.5rem)] top-9 z-20 rotate-[14deg] whitespace-nowrap rounded-[3px] bg-hero-black/90 px-1.5 py-0.5 text-[0.6rem] font-semibold text-hero-sand shadow-[0_2px_6px_rgb(0_0_0/0.5)] ring-1 ring-hero-sand/20"
                            >
                              {tagOf(collection.name)}
                            </span>
                            {/* Always full width, so turning it never squashes the picture. */}
                            <span className="flex w-full justify-center">
                              <span data-rail-piece className="block w-[var(--rail-open)] shrink-0 origin-top">
                                <Hanger />
                                <span className="relative -mt-0.5 block">
                                  <Piece collection={collection} planet={planet} />
                                  {/* On the piece itself, once it has turned to face the front. */}
                                  <span data-rail-explore className="absolute inset-x-0 bottom-[12%] flex justify-center">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-hero-sand/45 bg-hero-black/55 px-5 py-2 text-xs font-semibold text-hero-sand shadow-[0_8px_20px_-6px_rgb(0_0_0/0.7)]">
                                      Explore collection
                                      <ArrowRight aria-hidden="true" className="size-3.5" />
                                    </span>
                                  </span>
                                </span>
                              </span>
                            </span>
                          </span>
                          {/* Details under the rail; on touch screens they sit under their piece. */}
                          <span
                            data-rail-details
                            className="absolute inset-x-0 bottom-6 mx-auto flex w-[min(28rem,calc(100%-2rem))] flex-col items-center gap-2 text-center [@media(hover:none)]:w-full"
                          >
                            <span className={`${SERIF} text-2xl text-hero-sand`}>{collection.name}</span>
                            <span className="text-sm leading-relaxed text-hero-sand/80">{collection.description}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                  <li
                    data-rail-hint
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-24 text-center text-sm font-medium text-hero-sand/80 [@media(hover:none)]:hidden"
                  >
                    Brush along the rail. Hover a piece to turn it around.
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
