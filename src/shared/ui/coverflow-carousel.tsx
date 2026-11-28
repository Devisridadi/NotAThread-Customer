'use client';

/*
 * Adapted from the "3D coverflow carousel" React component supplied for this project. Changes from the
 * original: this project's colour tokens, next/image, sizes that follow the screen, no blur filters,
 * arrow keys only inside the carousel, a pause button, and room for actions on the chosen item.
 */

import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { buttonClass } from './button-link';
import { PlaceholderArt } from './placeholder-art';

export interface CoverFlowItem {
  id: string;
  title: string;
  /** A short label at the top of the card. */
  tag?: string;
  /** A line under the title, for example a price. */
  detail?: string;
  /** Without a picture, a placeholder is shown. */
  src?: string;
  /** Show the whole picture, for pieces cut out of their background. */
  contain?: boolean;
  alt: string;
  /** Where the link on the card leads. */
  href: string;
}

interface CoverFlowCarouselProps {
  items: CoverFlowItem[];
  /** Names the carousel for screen readers. */
  label: string;
  /** The text of the link on each card. */
  linkLabel?: string;
  /** Buttons for the chosen item, shown under the cards. */
  actions?: (item: CoverFlowItem) => ReactNode;
  autoplay?: boolean;
  /** Milliseconds each item stays in front. */
  interval?: number;
}

/** Dots are shown up to this many items; beyond it, a counter. */
const MAX_DOTS = 8;
/** How far a finger or mouse must move sideways to change the card, in pixels. */
const SWIPE = 45;

function Picture({ item, isFront, className }: { item: CoverFlowItem; isFront: boolean; className: string }) {
  if (!item.src) return <PlaceholderArt tone={1} className="absolute inset-0" />;
  return (
    <Image
      src={item.src}
      alt={isFront ? item.alt : ''}
      fill
      sizes="(min-width: 640px) 24rem, 78vw"
      loading="eager"
      draggable={false}
      className={className}
    />
  );
}

/** Where a card sits, by its distance from the front one. Percentages are of the card's width. */
function place(distance: number): CSSProperties {
  const side = Math.sign(distance);
  switch (Math.abs(distance)) {
    case 0:
      return { transform: 'translateX(0) scale(1) rotateY(0deg)', opacity: 1, zIndex: 30 };
    case 1:
      return { transform: `translateX(${side * 86}%) scale(0.84) rotateY(${side * -24}deg)`, opacity: 0.75, zIndex: 20 };
    case 2:
      return { transform: `translateX(${side * 155}%) scale(0.68) rotateY(${side * -38}deg)`, opacity: 0.45, zIndex: 10 };
    default:
      return { transform: 'translateX(0) scale(0.4)', opacity: 0, zIndex: 0, pointerEvents: 'none' };
  }
}

const ROUND = 'flex size-11 shrink-0 items-center justify-center rounded-full border border-lavender/50 hover:border-gold hover:text-gold';

export function CoverFlowCarousel({
  items,
  label,
  linkLabel = 'View',
  actions,
  autoplay = false,
  interval = 5000,
}: CoverFlowCarouselProps) {
  const total = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  // Still until the browser says otherwise, which is also safe for the first render.
  const [reducedMotion, setReducedMotion] = useState(true);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  // The list may have become shorter since the last choice.
  const current = total ? index % total : 0;
  const front = items[current];
  const playing = autoplay && !paused && !reducedMotion && total > 1;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!playing || hovered) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % total);
    }, interval);
    return () => window.clearInterval(timer);
  }, [playing, hovered, interval, total]);

  if (!front) return null;

  const show = (next: number) => {
    setPaused(true);
    setIndex((next + total) % total);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="on-dark @container relative overflow-hidden rounded-3xl bg-night px-4 py-5 text-text-inverse"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (!(event.target as Element).closest('[data-autoplay-control]')) setPaused(true);
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
      }}
    >
      {/* The chosen picture, loaded very small, so that stretched behind everything it reads as a soft glow. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {items.map((item) =>
          item.src ? (
            <Image
              key={item.id}
              src={item.src}
              alt=""
              width={24}
              height={24}
              className={`absolute inset-0 size-full scale-125 object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
                item.id === front.id ? 'opacity-25' : 'opacity-0'
              }`}
            />
          ) : null,
        )}
        <div className="absolute inset-0 bg-radial from-night-plum/40 to-night/95" />
      </div>

      {/* The cards. A finger moving up or down still scrolls the page. */}
      <div
        data-coverflow-stage
        className="relative flex touch-pan-y select-none justify-center [perspective:1400px]"
        style={
          // The card's width. On a short screen it shrinks, so that the buttons below stay in view.
          { '--card': 'min(24rem, 78cqw, max(14rem, calc((100dvh - 27.5rem) * 0.66)))' } as CSSProperties
        }
        onPointerDown={(event) => {
          swiped.current = false;
          start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const from = start.current;
          start.current = null;
          if (!from) return;
          const x = event.clientX - from.x;
          if (Math.abs(x) <= SWIPE || Math.abs(x) <= Math.abs(event.clientY - from.y)) return;
          swiped.current = true;
          show(current + (x < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        // Letting go after a swipe must not also select a card or follow its link.
        onClickCapture={(event) => {
          if (!swiped.current) return;
          swiped.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <ul className="relative h-[calc(var(--card)*1.5)] w-(--card)">
          {items.map((item, position) => {
            let distance = (position - current + total) % total;
            if (distance > total / 2) distance -= total;
            const isFront = distance === 0;
            return (
              <li
                key={item.id}
                data-card={position}
                data-front={isFront || undefined}
                aria-hidden={!isFront}
                onClick={() => !isFront && show(position)}
                style={place(distance)}
                className={`@container absolute inset-0 flex flex-col overflow-hidden rounded-3xl border bg-hero-plum transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none ${
                  isFront ? 'border-gold/60 shadow-2xl' : 'cursor-pointer border-lavender/25 shadow-lg'
                }`}
              >
                {/* A photograph fills the card; a cut-out piece gets its own room above the text. */}
                {!item.contain &&
                  (item.src ? (
                    <Picture item={item} isFront={isFront} className="object-cover" />
                  ) : (
                    <PlaceholderArt tone={position} className="absolute inset-0" />
                  ))}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-night/30 via-transparent via-35% to-night/95"
                />
                {item.tag && (
                  <p className="absolute right-3 top-3 z-10 rounded-full bg-night/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                    {item.tag}
                  </p>
                )}
                <div className="relative flex min-h-0 flex-1 flex-col justify-end">
                  {item.contain && (
                    <div data-cutout className="relative mt-12 min-h-0 flex-1">
                      <Picture item={item} isFront={isFront} className="object-contain px-[8%]" />
                    </div>
                  )}
                </div>
                <div
                  inert={!isFront}
                  className={`relative flex flex-col items-center gap-1.5 p-3 text-center transition-[transform,opacity] duration-500 motion-reduce:transition-none @min-[18rem]:gap-2 @min-[18rem]:p-5 ${
                    isFront ? '' : 'translate-y-4 opacity-0'
                  }`}
                >
                  <h2 className="text-lg font-semibold leading-tight text-text-inverse @min-[15rem]:text-2xl @min-[21rem]:text-3xl">
                    {item.title}
                  </h2>
                  <span aria-hidden="true" className="h-0.5 w-9 shrink-0 rounded-full bg-gold" />
                  {item.detail && <p className="text-sm font-semibold @min-[15rem]:text-base">{item.detail}</p>}
                  <Link href={item.href} draggable={false} className={`${buttonClass('outline-light')} bg-night/60`}>
                    {linkLabel}
                    <span className="sr-only"> {item.title}</span>
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative mt-4 flex flex-col items-center gap-3">
        {actions && <div className="flex w-full flex-wrap justify-center gap-3">{actions(front)}</div>}
        {total > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1">
            <button type="button" aria-label="Previous piece" onClick={() => show(current - 1)} className={ROUND}>
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            {total <= MAX_DOTS ? (
              items.map((item, position) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show ${item.title}`}
                  aria-current={position === current ? 'true' : undefined}
                  onClick={() => show(position)}
                  className="group flex size-11 items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 rounded-full ${position === current ? 'w-7 bg-gold' : 'w-2 bg-lavender/50 group-hover:bg-gold'}`}
                  />
                </button>
              ))
            ) : (
              <span className="px-3 text-sm tabular-nums">
                {current + 1} / {total}
              </span>
            )}
            <button type="button" aria-label="Next piece" onClick={() => show(current + 1)} className={ROUND}>
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
            {autoplay && !reducedMotion && (
              <button
                type="button"
                data-autoplay-control
                aria-label={paused ? 'Resume automatic slides' : 'Pause automatic slides'}
                onClick={() => setPaused((value) => !value)}
                className={`${ROUND} ml-2`}
              >
                {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
              </button>
            )}
          </div>
        )}
      </div>
      {/* Silent while the cards move by themselves; spoken after a choice. */}
      <p role="status" aria-live={playing ? 'off' : 'polite'} aria-atomic="true" className="sr-only">
        {current + 1} of {total}: {front.title}
      </p>
    </section>
  );
}
