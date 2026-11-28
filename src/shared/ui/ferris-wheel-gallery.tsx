'use client';

/*
 * Adapted from the "Ferris wheel gallery" React component (21st.dev). Changes from the original:
 * this project's colour tokens, next/image, an optional link and badge for each item, larger
 * controls, no capture of ordinary page scrolling, no announcements while it turns by itself, one
 * quick turn straight to the chosen item, and a details box that keeps the same height.
 */

import { ArrowLeft, ArrowRight, ChevronDown, ImageIcon, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import * as React from 'react';
import { buttonClass } from './button-link';
import { PlaceholderArt } from './placeholder-art';

export interface FerrisWheelItem {
  id: string;
  /** Without a picture, a placeholder is shown. */
  src?: string;
  /** Show the whole picture on a dark backing, for pieces cut out of their background. */
  contain?: boolean;
  alt: string;
  title: string;
  /** A short line under the title. */
  meta?: string;
  badge?: React.ReactNode;
  description?: string;
  /** A last, small line, for example what the picture shows. */
  note?: string;
  /** Where the link in the detail panel leads. */
  href?: string;
}

type DivProps = React.ComponentProps<'div'>;

export interface FerrisWheelGalleryProps extends DivProps {
  items: FerrisWheelItem[];
  /** What one item is, in lower case, for example "request". */
  noun?: string;
  /** What the items are together, shown in the hub of the wheel. */
  plural?: string;
  /** The text of each item's link. */
  linkLabel?: string;
  /** Zero-based item index. Omit to let the gallery own its selection. */
  active?: number;
  defaultActive?: number;
  onActiveChange?: (index: number) => void;
  /** Physical direction when moving to the next item. */
  direction?: 'cw' | 'ccw';
  /** Opt in only where wanted. Input or focus pauses automatic rotation. */
  autoplay?: boolean;
  interval?: number;
}

/** A turn to the next item. */
const TURN_MS = 380;
/** Added for each further item passed on the way. */
const STEP_MS = 60;
const SWAY_MS = 300;

function wrap(index: number, total: number) {
  return total > 0 ? ((Math.trunc(Number.isFinite(index) ? index : 0) % total) + total) % total : 0;
}

const two = (value: number) => String(value).padStart(2, '0');

function Photo({ item, thumbnail = false }: { item: FerrisWheelItem; thumbnail?: boolean }) {
  const [failed, setFailed] = React.useState('');
  const [loading, setLoading] = React.useState('');
  const [shown, setShown] = React.useState('');
  const image = React.useRef<HTMLImageElement | null>(null);
  // Server markup stays visible; only a photo still downloading after mount waits behind a skeleton.
  React.useLayoutEffect(() => {
    const node = image.current;
    if (node && !(node.complete && node.naturalWidth > 0)) setLoading(item.src ?? '');
  }, [item.src]);

  if (!item.src) return <PlaceholderArt tone={1} className="absolute inset-0" />;
  const pending = loading === item.src && shown !== item.src && failed !== item.src;

  return (
    <>
      {item.contain && <span aria-hidden="true" className="absolute inset-0 bg-hero-plum" />}
      {pending && (
        <span aria-hidden="true" data-photo-skeleton className="absolute inset-0 bg-surface-muted motion-safe:animate-pulse" />
      )}
      {failed !== item.src && (
        <Image
          ref={image}
          src={item.src}
          alt={thumbnail ? '' : item.alt}
          fill
          sizes={thumbnail ? '(min-width: 600px) 12rem, 5rem' : '(min-width: 600px) 32rem, 100vw'}
          loading="eager"
          draggable={false}
          onLoad={() => setShown(item.src ?? '')}
          onError={() => setFailed(item.src ?? '')}
          data-photo-state={pending ? 'loading' : 'ready'}
          className={`${item.contain ? 'object-contain p-[6%]' : 'object-cover'} ${
            pending ? 'opacity-0' : loading === item.src ? 'opacity-100 transition-opacity duration-500 motion-reduce:transition-none' : ''
          }`}
        />
      )}
      {failed === item.src && (
        <span
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-muted text-text-muted"
          role={thumbnail ? undefined : 'img'}
          aria-label={thumbnail ? undefined : `${item.alt}: picture unavailable`}
        >
          <ImageIcon className={thumbnail ? 'size-4' : 'size-6'} aria-hidden="true" />
          {!thumbnail && <span className="text-xs">Picture unavailable</span>}
        </span>
      )}
    </>
  );
}

/** The details of every item share one cell of a grid. */
const CAPTION = 'flex flex-col items-start gap-2 self-start [grid-area:1/1]';

function Caption({ item, eyebrow, heading = false }: { item: FerrisWheelItem; eyebrow: string; heading?: boolean }) {
  // Only the visible copy is a heading.
  const Title = heading ? 'h2' : 'p';
  return (
    <>
      <p className="border-l-2 border-accent pl-2 text-xs font-semibold uppercase tracking-wider text-text-muted">{eyebrow}</p>
      <Title className="break-words font-display text-2xl font-semibold leading-tight text-brand @min-[900px]/ferris:text-3xl">
        {item.title}
      </Title>
      {item.badge}
      {item.meta && <p className="text-sm text-text-muted">{item.meta}</p>}
      {item.description && <p className="line-clamp-4 max-w-[70ch] break-words text-sm">{item.description}</p>}
      {item.note && <p className="text-xs text-text-muted">{item.note}</p>}
    </>
  );
}

/** A vertical wheel with upright gondolas, and the chosen item's details beside it. */
export function FerrisWheelGallery({
  items,
  noun = 'picture',
  plural = 'pictures',
  linkLabel = 'View',
  active,
  defaultActive = 0,
  onActiveChange,
  direction = 'cw',
  autoplay = false,
  interval = 2600,
  className,
  ref,
  onKeyDown,
  onFocusCapture,
  ...rest
}: FerrisWheelGalleryProps) {
  const total = items.length;
  const [localActive, setLocalActive] = React.useState(() => wrap(defaultActive, total));
  const selected = wrap(active ?? localActive, total);
  const sign = direction === 'cw' ? 1 : -1;
  const slot = total > 0 ? 360 / total : 0;
  // A motion-free first render is also safe for SSR and reduced-motion hydration.
  const [reducedMotion, setReducedMotion] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  /** A pointer over the wheel holds it still, so that a gondola can be chosen. */
  const [hovered, setHovered] = React.useState(false);
  const [phase, setPhase] = React.useState('idle');
  const [view, setView] = React.useState(() => ({ index: selected, previous: selected }));
  const [announcement, setAnnouncement] = React.useState('');
  const initialAngle = React.useRef(selected * slot * sign);
  const angle = React.useRef(initialAngle.current);
  const wheelRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const counters = React.useRef<(HTMLDivElement | null)[]>([]);
  const gondolas = React.useRef<(HTMLDivElement | null)[]>([]);
  const photoRef = React.useRef<HTMLDivElement | null>(null);
  const previousRef = React.useRef<HTMLDivElement | null>(null);
  const captionRef = React.useRef<HTMLDivElement | null>(null);
  const command = React.useRef<((index: number) => void) | null>(null);
  const requestRef = React.useRef<((index: number, user?: boolean) => void) | null>(null);
  const drag = React.useRef<{ id: number; x: number; y: number; captured: boolean } | null>(null);
  const suppressClickUntil = React.useRef(0);
  const latest = React.useRef({ selected, active, onActiveChange, items });
  latest.current = { selected, active, onActiveChange, items };
  const labelId = React.useId();
  const helpId = React.useId();

  React.useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // One frame clock writes both transforms: counter-rotation cannot drift from the wheel. A new
  // choice is reached in one turn, the short way round, even if the wheel is still moving.
  React.useLayoutEffect(() => {
    /** The item the wheel is showing, or turning towards. */
    let shown = latest.current.selected;
    let goal = shown * slot * sign;
    let frame = 0;
    let sways: Animation[] = [];
    let settleTimer = 0;
    let disposed = false;

    const paint = (value: number) => {
      angle.current = value;
      if (wheelRef.current) wheelRef.current.style.transform = `rotate(${value}deg)`;
      counters.current.forEach((node) => {
        if (node) node.style.transform = `rotate(${-value}deg)`;
      });
    };
    const stopSway = () => {
      window.clearTimeout(settleTimer);
      sways.forEach((animation) => animation.cancel());
      sways = [];
    };
    const sway = (turn: number) => {
      // Two complete oscillations with a decaying amplitude, then exact zero.
      const swing = [0, -2.6, 0, 1.7, 0, -0.9, 0, 0.35, 0];
      sways = gondolas.current.flatMap((node) =>
        node
          ? [
              node.animate(
                swing.map((value) => ({ transform: `rotate(${value * turn}deg)` })),
                { duration: SWAY_MS, easing: 'ease-in-out' },
              ),
            ]
          : [],
      );
      setPhase('settling');
      settleTimer = window.setTimeout(() => {
        if (!disposed) setPhase('idle');
      }, SWAY_MS);
    };
    const announce = () => {
      const item = latest.current.items[shown];
      if (item) setAnnouncement(`${shown + 1} of ${total}: ${item.title}`);
    };
    paint(goal);
    setView({ index: shown, previous: shown });
    setPhase('idle');
    command.current = (index) => {
      const next = wrap(index, total);
      if (next === shown) return;
      let distance = wrap(next - shown, total);
      if (distance > total / 2) distance -= total;
      const previous = shown;
      shown = next;
      goal += distance * slot * sign;
      cancelAnimationFrame(frame);
      stopSway();
      // The details change at once; the wheel follows.
      setView({ index: next, previous: reducedMotion ? next : previous });
      if (reducedMotion) {
        paint(goal);
        setPhase('idle');
        announce();
        return;
      }
      const from = angle.current;
      const duration = TURN_MS + STEP_MS * (Math.abs(distance) - 1);
      const started = performance.now();
      setPhase('turning');
      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - started) / duration);
        const tail = progress - 1;
        const spring = 1 + 2.2 * tail ** 3 + 1.2 * tail ** 2;
        paint(from + (goal - from) * spring);
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
          return;
        }
        paint(goal);
        announce();
        sway(Math.sign(distance));
      };
      frame = requestAnimationFrame(tick);
    };
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      stopSway();
      command.current = null;
    };
  }, [total, slot, sign, reducedMotion]);

  React.useLayoutEffect(() => {
    command.current?.(selected);
  }, [selected, total, direction, reducedMotion]);

  React.useLayoutEffect(() => {
    if (reducedMotion || view.index === view.previous) return;
    const options: KeyframeAnimationOptions = { duration: 220, easing: 'ease-out' };
    const fades = [
      photoRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], options),
      previousRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], options),
      captionRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], options),
    ];
    return () => fades.forEach((animation) => animation?.cancel());
  }, [view, reducedMotion]);

  const request = (index: number, user = true) => {
    if (user) setPaused(true);
    const next = wrap(index, total);
    if (next === latest.current.selected || total < 2) return;
    if (latest.current.active === undefined) setLocalActive(next);
    latest.current.onActiveChange?.(next);
  };
  requestRef.current = request;

  // A sideways scroll, or Shift with the mouse wheel, turns the wheel. Ordinary scrolling moves the page.
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage || total < 2) return;
    let lastWheel = -Infinity;
    let amount = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!sideways && !event.shiftKey) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel < TURN_MS + 80) return;
      amount +=
        (sideways ? event.deltaX : event.deltaY) *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1);
      if (Math.abs(amount) < 14) return;
      requestRef.current?.(latest.current.selected + Math.sign(amount));
      amount = 0;
      lastWheel = now;
    };
    stage.addEventListener('wheel', wheel, { passive: false });
    return () => stage.removeEventListener('wheel', wheel);
  }, [total]);

  const turning = autoplay && !paused && !reducedMotion && total > 1;
  React.useEffect(() => {
    if (!turning || hovered) return;
    const delay = Number.isFinite(interval) ? Math.max(TURN_MS + SWAY_MS, interval) : 2600;
    const timer = window.setInterval(() => {
      if (!document.hidden) requestRef.current?.(latest.current.selected + 1, false);
    }, delay);
    return () => window.clearInterval(timer);
  }, [turning, hovered, total, interval]);

  const current = items[wrap(view.index, total)];
  const previous = items[wrap(view.previous, total)];
  const roundButton = 'flex size-11 shrink-0 items-center justify-center rounded-full disabled:opacity-40';

  return (
    <div
      {...rest}
      ref={ref}
      data-ferris-gallery
      data-active={selected}
      data-visible={view.index}
      data-phase={phase}
      data-reduced-motion={reducedMotion}
      className={`@container/ferris w-full text-text ${className ?? ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={rest['aria-label'] ?? 'Ferris wheel gallery'}
      onFocusCapture={(event) => {
        onFocusCapture?.(event);
        if (!event.defaultPrevented && !(event.target instanceof Element && event.target.closest('[data-autoplay-control]')))
          setPaused(true);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          request(selected + (event.key === 'ArrowRight' ? 1 : -1));
        }
      }}
    >
      {!current ? (
        <div
          className="flex min-h-72 items-center justify-center rounded-3xl border border-dashed border-border bg-surface text-sm text-text-muted"
          role="status"
        >
          There are no {plural} to show.
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 @min-[600px]/ferris:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] @min-[900px]/ferris:gap-14 @min-[1300px]/ferris:grid-cols-[minmax(0,52rem)_32rem] @min-[1300px]/ferris:justify-center">
          <div>
            <div
              ref={stageRef}
              data-wheel-stage
              tabIndex={0}
              role="group"
              aria-label={`Wheel of ${plural}`}
              aria-describedby={helpId}
              // The wheel is never taller than the screen. A finger moving up or down still scrolls the page.
              className="relative mx-auto w-full max-w-[380px] touch-pan-y select-none overflow-hidden rounded-3xl pb-4 @min-[600px]/ferris:max-w-[min(48rem,max(24rem,calc(100dvh-21rem)))]"
              onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                setPaused(true);
                drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, captured: false };
              }}
              onPointerMove={(event) => {
                const start = drag.current;
                if (!start || start.id !== event.pointerId) return;
                if (!start.captured && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  start.captured = true;
                }
              }}
              onPointerUp={(event) => {
                const start = drag.current;
                drag.current = null;
                if (!start || start.id !== event.pointerId) return;
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  event.currentTarget.releasePointerCapture(event.pointerId);
                const x = event.clientX - start.x;
                const y = event.clientY - start.y;
                const delta = Math.abs(x) >= Math.abs(y) ? x : y;
                if (start.captured) suppressClickUntil.current = performance.now() + 300;
                if (Math.abs(delta) >= 30) request(selected - Math.sign(delta));
              }}
              onPointerCancel={() => {
                drag.current = null;
              }}
              onLostPointerCapture={() => {
                drag.current = null;
              }}
            >
              <div className="relative aspect-square">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center text-text-muted">
                  <span className="text-[11px] font-semibold tracking-[0.22em]">ON VIEW</span>
                  <ChevronDown className="size-3" />
                </div>
                <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-brand/30" viewBox="0 0 400 400" fill="none">
                  <path d="M200 184 146 362M200 184 254 362M124 362H276" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <div
                  ref={wheelRef}
                  data-wheel
                  className="absolute left-[17%] top-[13%] size-[66%] rounded-full border-2 border-brand/25 will-change-transform"
                  style={{ transform: `rotate(${initialAngle.current}deg)` }}
                >
                  <div aria-hidden="true" className="absolute inset-[6%] rounded-full border border-brand/15" />
                  {Array.from({ length: 24 }, (_, light) => (
                    <span
                      key={`light-${light}`}
                      aria-hidden="true"
                      data-rim-light
                      className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/70"
                      style={{
                        left: `${(50 + Math.sin((light * Math.PI) / 12) * 50).toFixed(3)}%`,
                        top: `${(50 - Math.cos((light * Math.PI) / 12) * 50).toFixed(3)}%`,
                      }}
                    />
                  ))}
                  {items.map((item, index) => {
                    const radians = (-sign * index * slot * Math.PI) / 180;
                    const isActive = index === view.index;
                    return (
                      <React.Fragment key={item.id}>
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-1/2 h-px w-1/2 origin-left bg-brand/15"
                          style={{ transform: `rotate(${-90 - sign * index * slot}deg)` }}
                        />
                        <div
                          data-gondola-anchor={index}
                          className="absolute w-[34%]"
                          style={{
                            left: `${(50 + Math.sin(radians) * 50).toFixed(3)}%`,
                            top: `${(50 - Math.cos(radians) * 50).toFixed(3)}%`,
                            zIndex: isActive ? 20 : 10,
                          }}
                        >
                          <div
                            ref={(node) => {
                              counters.current[index] = node;
                            }}
                            data-counter={index}
                            className="relative origin-top-left will-change-transform"
                            style={{ transform: `rotate(${-initialAngle.current}deg)` }}
                          >
                            <div className="absolute left-0 top-0 w-full -translate-x-1/2">
                              <div
                                ref={(node) => {
                                  gondolas.current[index] = node;
                                }}
                                data-pendulum={index}
                                className="relative origin-top"
                              >
                                <span aria-hidden="true" className="mx-auto block h-2.5 w-0.5 rounded-full bg-brand/40" />
                                <button
                                  type="button"
                                  data-gondola={index}
                                  aria-label={`Show ${item.title}, ${index + 1} of ${total}`}
                                  aria-current={isActive ? 'true' : undefined}
                                  aria-controls={labelId}
                                  onClick={() => {
                                    if (performance.now() >= suppressClickUntil.current) request(index);
                                  }}
                                  className={`relative block w-full rounded-lg border bg-surface p-1 shadow-sm ${
                                    isActive ? 'border-accent ring-2 ring-accent/40' : 'border-border hover:border-brand'
                                  }`}
                                  style={{
                                    transform: `scale(${isActive ? 1.12 : 1})`,
                                    transition: reducedMotion ? 'none' : 'transform 320ms ease',
                                  }}
                                >
                                  <span className="relative block aspect-[1.45] overflow-hidden rounded bg-surface-muted">
                                    <Photo item={item} thumbnail />
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className={`mt-1 block text-center text-[11px] tabular-nums leading-none ${
                                      isActive ? 'font-semibold text-text' : 'text-text-muted'
                                    }`}
                                  >
                                    {two(index + 1)}
                                  </span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-[46%] flex size-[18%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-brand/25 bg-surface shadow-md"
                >
                  <span className="font-display text-2xl font-semibold leading-none text-brand">{two(total)}</span>
                  <span className="mt-1 text-[9px] font-semibold uppercase leading-none text-text-muted">
                    {total === 1 ? noun : plural}
                  </span>
                </div>
              </div>
            </div>
            <p id={helpId} className="mt-1 text-center text-xs text-text-muted">
              Drag the wheel or use the arrow keys.
            </p>
          </div>
          <div data-detail-panel id={labelId} className="grid grid-cols-[minmax(0,1fr)] gap-5 rounded-3xl border border-border bg-surface p-4 sm:p-5">
            <div className="relative aspect-[1.6] min-w-0 overflow-hidden rounded-2xl bg-surface-muted">
              {previous && view.previous !== view.index && (
                <div ref={previousRef} data-previous-photo aria-hidden="true" className="absolute inset-0" style={{ opacity: 0 }}>
                  <Photo item={previous} />
                </div>
              )}
              <div ref={photoRef} data-current-photo className="absolute inset-0">
                <Photo key={current.id} item={current} />
              </div>
            </div>
            <div className="min-w-0">
              {/* Every item's text is laid in one place, unseen, so the box keeps the height of the
                  longest one and the buttons below it stay still. */}
              <div className="grid grid-cols-[minmax(0,1fr)]">
                {items.map((item, index) => (
                  <div key={item.id} aria-hidden="true" data-caption-size className={`invisible ${CAPTION}`}>
                    <Caption item={item} eyebrow={`${noun} ${two(index + 1)}`} />
                  </div>
                ))}
                <div ref={captionRef} data-caption className={CAPTION}>
                  <Caption item={current} eyebrow={`${noun} ${two(view.index + 1)}`} heading />
                </div>
              </div>
              {current.href && (
                <Link href={current.href} className={`${buttonClass()} mt-4 w-full`}>
                  {linkLabel}
                  <span className="sr-only"> {current.title}</span>
                </Link>
              )}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  data-previous
                  aria-label={`Previous ${noun}`}
                  disabled={total < 2}
                  onClick={() => request(selected - 1)}
                  className={`${roundButton} border border-border hover:bg-surface-muted`}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-next
                  aria-label={`Next ${noun}`}
                  disabled={total < 2}
                  onClick={() => request(selected + 1)}
                  className={`${roundButton} border border-brand text-brand hover:bg-brand hover:text-brand-contrast`}
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                <span aria-hidden="true" className="ml-auto text-xs tabular-nums text-text-muted">
                  {two(view.index + 1)} / {two(total)}
                </span>
                {autoplay && !reducedMotion && total > 1 && (
                  <button
                    data-autoplay-control
                    type="button"
                    aria-label={paused ? 'Resume automatic rotation' : 'Pause automatic rotation'}
                    onClick={() => setPaused(!paused)}
                    className={`${roundButton} border border-border hover:bg-surface-muted`}
                  >
                    {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Silent while the wheel turns by itself; spoken after a choice. */}
      <span role="status" aria-live={turning ? 'off' : 'polite'} aria-atomic="true" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
