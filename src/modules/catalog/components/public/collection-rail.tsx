'use client';

import type { Collection, FileRef } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { SERIF } from '@/shared/ui/theme';

const SIZES = '(min-width: 1024px) 15rem, 13rem';

/** Tags are small, so "Custom Rugs" reads as "Rugs"; the full name shows below the rail. */
const tagOf = (name: string) => name.replace(/^custom\s+/i, '');

/** Every piece gets the same box, so they hang in an even row like clothes on a rail. */
const BOX = 'relative block h-[clamp(13rem,30vh,17rem)] w-full';

/** A piece's slot while it hangs side-on, in rem. Must match `[data-rail-item]` in globals.css. */
const CLOSED_REM = 6.5;

const ARROW =
  'flex size-10 shrink-0 items-center justify-center rounded-full border border-hero-sand/35 text-hero-sand transition-colors hover:border-hero-peach hover:text-hero-peach disabled:pointer-events-none disabled:opacity-30';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const twoDigits = (value: number) => String(value).padStart(2, '0');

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

interface CollectionRailProps {
  /** In rail order. */
  collections: Collection[];
  /** Stands in for a collection that has no photograph yet. */
  planet: FileRef;
}

/*
 * The collections hang side-on from a chrome rod like clothes on a shop rail. One piece at a time
 * swings round to face the front, with its name and story underneath. The visitor steps along with
 * the arrows or the progress marks, by swiping on a touch screen, or by hovering or focusing a
 * piece. The page itself scrolls normally. On narrow screens the rail slides so the piece being
 * shown is in the middle.
 */
export function CollectionRail({ collections, planet }: CollectionRailProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [pointed, setPointed] = useState<number | null>(null);
  const [shift, setShift] = useState(0);
  const count = collections.length;
  const open = pointed ?? active;

  // On narrow screens the rail is wider than the screen: slide it so the open piece is centred.
  // Worked out from the slots' final widths, so it moves together with them.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;
    const probe = probeRef.current;
    if (!viewport || !list || !probe) return;
    const measure = () => {
      const style = getComputedStyle(list);
      const pad = parseFloat(style.paddingLeft);
      const gap = parseFloat(style.columnGap) || 0;
      const closed = CLOSED_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
      const wide = probe.offsetWidth;
      const total = pad * 2 + wide + closed * (count - 1) + gap * (count - 1);
      const room = viewport.clientWidth;
      if (total <= room) return setShift(0);
      const centre = pad + open * (closed + gap) + wide / 2;
      setShift(clamp(room / 2 - centre, room - total, 0));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [open, count]);

  const goTo = (index: number) => setActive(clamp(index, 0, count - 1));

  // A sideways swipe on the rail steps along it; an upright one is left to scroll the page.
  const swipe = useRef<{ x: number; y: number } | null>(null);

  return (
    <div ref={rootRef} className="mt-12">
      <div
        ref={viewportRef}
        className="-mx-5 overflow-hidden px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          swipe.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const start = swipe.current;
          const touch = event.changedTouches[0];
          swipe.current = null;
          if (!start || !touch) return;
          const dx = touch.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(touch.clientY - start.y) * 1.5) goTo(active + (dx < 0 ? 1 : -1));
        }}
      >
        <div
          className="relative mx-auto w-max min-w-full transition-transform duration-700 ease-standard lg:w-[min(62rem,100%)] lg:min-w-0"
          style={{ transform: `translateX(${shift}px)` }}
        >
          {/* A chrome rod held by a bracket at each end. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 flex items-center">
            <span data-rail-bracket className="h-7 w-3.5 shrink-0 rounded-[3px]" />
            <span data-rail-rod className="h-2.5 flex-1 rounded-full" />
            <span data-rail-bracket className="h-7 w-3.5 shrink-0 rounded-[3px]" />
          </span>
          <ul
            ref={listRef}
            style={{ '--rail-open': 'clamp(11rem,17vw,15rem)' } as CSSProperties}
            className="relative flex items-start justify-center gap-4 px-14 pt-3 lg:px-20"
          >
            {/* Measures the open slot's width for the sliding on narrow screens. */}
            <span ref={probeRef} aria-hidden="true" className="invisible absolute h-0 w-[var(--rail-open)]" />
            {collections.map((collection, index) => {
              const sway = {
                '--sway-time': `${5.5 + (index % 3) * 0.9}s`,
                '--sway-delay': `${-index * 1.3}s`,
              } as CSSProperties;
              return (
                <li
                  key={collection.id}
                  data-rail-item=""
                  data-open={index === open ? '' : undefined}
                  data-seen={index < active ? '' : undefined}
                  className="shrink-0"
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(index)}
                  onPointerLeave={(event) => event.pointerType === 'mouse' && setPointed(null)}
                  onFocus={() => setPointed(index)}
                  onBlur={() => setPointed(null)}
                >
                  <Link href={routes.collections.detail(collection.slug)} className="flex flex-col items-center rounded-md outline-offset-4">
                    <span className="sr-only">{collection.name}</span>
                    <span data-rail-swing="" style={sway} className="relative flex w-full flex-col items-center [perspective:900px]">
                      <Hook />
                      {/* A tag on the shoulder, like a price tag, facing the viewer. */}
                      <span
                        data-rail-tag=""
                        aria-hidden="true"
                        className="absolute left-[calc(50%+0.5rem)] top-9 z-20 rotate-[14deg] whitespace-nowrap rounded-[3px] bg-hero-black/90 px-1.5 py-0.5 text-[0.6rem] font-semibold text-hero-sand shadow-[0_2px_6px_rgb(0_0_0/0.5)] ring-1 ring-hero-sand/20"
                      >
                        {tagOf(collection.name)}
                      </span>
                      {/* Always full width, so turning it never squashes the picture. */}
                      <span className="flex w-full justify-center">
                        <span data-rail-piece="" className="block w-[var(--rail-open)] shrink-0 origin-top">
                          <Hanger />
                          <span className="relative -mt-0.5 block">
                            <Piece collection={collection} planet={planet} />
                            {/* On the piece itself, once it has turned to face the front. */}
                            <span data-rail-explore="" aria-hidden="true" className="absolute inset-x-0 bottom-[10%] flex justify-center">
                              <span className="inline-flex items-center gap-2 rounded-full border border-hero-sand/45 bg-hero-black/60 px-5 py-2 text-xs font-semibold text-hero-sand shadow-[0_8px_20px_-6px_rgb(0_0_0/0.7)]">
                                Explore collection
                                <ArrowRight aria-hidden="true" className="size-3.5" />
                              </span>
                            </span>
                          </span>
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* The piece being shown: its name and story, crossfading as the next one turns round. */}
      <div className="mx-auto mt-6 grid max-w-md text-center">
        {collections.map((collection, index) => (
          <div
            key={collection.id}
            aria-hidden={index !== open}
            className={`[grid-area:1/1] flex flex-col items-center gap-1.5 transition-[opacity,translate] duration-500 ease-standard ${
              index === open ? 'opacity-100 delay-150' : 'pointer-events-none translate-y-2 opacity-0'
            }`}
          >
            <p className={`${SERIF} text-3xl leading-tight text-hero-sand`}>{collection.name}</p>
            <p className="text-sm leading-relaxed text-hero-sand/85">{collection.description}</p>
          </div>
        ))}
      </div>

      {/* Where along the rail the visitor is. Each mark also jumps to its piece. */}
      <div className="mx-auto mt-8 flex w-[min(30rem,100%)] items-center gap-3">
        <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous collection" className={ARROW}>
          <ArrowLeft aria-hidden="true" className="size-4" />
        </button>
        <p className="w-14 shrink-0 text-xs font-semibold tabular-nums tracking-[0.18em] text-hero-peach">
          {twoDigits(active + 1)}
          <span className="text-hero-sand/55"> / {twoDigits(count)}</span>
        </p>
        <ol className="flex flex-1 gap-1.5">
          {collections.map((collection, index) => (
            <li key={collection.id} className="flex-1">
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show ${collection.name}`}
                aria-current={index === active ? 'step' : undefined}
                className="group flex min-h-11 w-full items-center"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-hero-sand/20 transition-colors group-hover:bg-hero-sand/35">
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-[var(--thread)] shadow-[0_0_8px_var(--thread)] transition-[scale] duration-500 ease-standard"
                    style={{ scale: index <= active ? '1 1' : '0 1' }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => goTo(active + 1)} disabled={active === count - 1} aria-label="Next collection" className={ARROW}>
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-hero-sand/65">
        <span className="[@media(hover:none)]:hidden">Hover a piece, or use the arrows, to turn it around.</span>
        <span className="hidden [@media(hover:none)]:inline">Swipe the rail, or use the arrows, to turn each piece around.</span>
      </p>
    </div>
  );
}
