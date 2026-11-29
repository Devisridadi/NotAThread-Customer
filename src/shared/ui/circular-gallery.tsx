'use client';

/*
 * Adapted from the 21st.dev "Circular Gallery" the user supplied on 2026-11-29 (licence not stated).
 * Changes: the ring does not turn with the page scroll; it follows the mouse across it, moves on
 * one card at a time when idle, and can be turned with the arrows or by dragging on touch screens, and is moved straight on the DOM
 * each frame instead of re-rendering React. Card size and ring radius follow the space available.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

interface CircularGalleryProps<T> {
  items: T[];
  getKey: (item: T) => string;
  /** The card face. `front` is true for the card facing the viewer. */
  renderItem: (item: T, index: number, front: boolean) => ReactNode;
  /** Name for the carousel, read by screen readers. */
  label: string;
  /** Seconds between automatic moves to the next card while idle. */
  advanceEvery?: number;
  className?: string;
}

const SNAP_EASE = 7;

export function CircularGallery<T>({
  items,
  getKey,
  renderItem,
  label,
  advanceEvery = 4,
  className = '',
}: CircularGalleryProps<T>) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const target = useRef(0);
  const kickRef = useRef<() => void>(() => {});
  const [front, setFront] = useState(0);
  const [size, setSize] = useState({ w: 260, h: 347, r: 520 });
  const n = items.length;
  const step = 360 / Math.max(1, n);

  // card size and ring radius from the space available
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => {
      const W = stage.clientWidth, H = stage.clientHeight;
      // Never so small that a card's words do not fit: on short screens it takes more of the room.
      const h = Math.max(Math.min(300, H * 0.92), Math.min(400, H * 0.72, (W * 0.7 * 4) / 3));
      const w = Math.round(h * 0.75);
      // just far enough out that neighbours do not overlap
      const r = Math.round((w / 2 / Math.tan(Math.PI / Math.max(3, n))) * 1.12);
      setSize({ w, h: Math.round(h), r });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [n]);

  // the frame loop: eases the ring toward `target.current`, which the cursor, arrows, drag and
  // the idle advance all set
  useEffect(() => {
    const stage = stageRef.current, ring = ringRef.current;
    if (!stage || !ring || n === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = target.current, idle = 0, last = performance.now(), raf = 0, visible = false, paused = false;
    let shownFront = -1;
    let dragX: number | null = null;

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // idle: move on one card every `advanceEvery` seconds
      if (!reduced && !paused) { idle += dt; if (idle >= advanceEvery) { idle = 0; target.current -= step; } } else idle = 0;
      const goal = target.current;
      current = reduced ? goal : current + (goal - current) * Math.min(1, dt * SNAP_EASE);
      ring.style.transform = `translateZ(${-size.r}px) rotateY(${current}deg)`;
      let best = 0, bestDist = 999;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const rel = (((i * step + current) % 360) + 540) % 360 - 180; // -180..180, 0 = facing us
        const dist = Math.abs(rel);
        if (dist < bestDist) { bestDist = dist; best = i; }
        card.style.opacity = String(Math.max(0.12, 1 - dist / 150));
        card.style.pointerEvents = dist < 60 ? 'auto' : 'none';
      });
      if (best !== shownFront) { shownFront = best; setFront(best); }
      const settling = Math.abs(goal - current) > 0.01;
      if (visible && (settling || (!reduced && !paused))) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      kick();
    });
    io.observe(stage);
    const pause = () => { paused = true; };
    const resume = () => { paused = false; kick(); };
    stage.addEventListener('pointerenter', pause);
    stage.addEventListener('pointerleave', resume);
    stage.addEventListener('focusin', pause);
    stage.addEventListener('focusout', resume);

    // a mouse over the ring turns it to follow the cursor: left edge = first card, right edge = last
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || dragX !== null) return;
      const r = stage.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const want = -Math.round(p * (n - 1)) * step;
      // the same card the short way round
      const next = want + 360 * Math.round((target.current - want) / 360);
      if (next !== target.current) { target.current = next; kick(); }
    };
    stage.addEventListener('pointermove', follow);

    // touch: drag sideways to turn; vertical swipes still scroll the page (touch-action: pan-y)
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || (e.target as Element).closest('a,button')) return;
      dragX = e.clientX;
      paused = true;
    };
    const move = (e: PointerEvent) => {
      if (dragX === null) return;
      target.current += (e.clientX - dragX) * 0.3;
      dragX = e.clientX;
      kick();
    };
    const up = () => {
      if (dragX === null) return;
      dragX = null;
      paused = false;
      target.current = Math.round(target.current / step) * step; // settle on the nearest card
      kick();
    };
    stage.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    kickRef.current = kick;

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stage.removeEventListener('pointerenter', pause);
      stage.removeEventListener('pointerleave', resume);
      stage.removeEventListener('focusin', pause);
      stage.removeEventListener('focusout', resume);
      stage.removeEventListener('pointermove', follow);
      stage.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [n, step, size.r, advanceEvery]);

  const turn = (dir: 1 | -1) => {
    target.current = Math.round(target.current / step) * step - dir * step;
    kickRef.current();
  };

  const BUTTON =
    'inline-flex size-11 items-center justify-center rounded-full border border-hero-sand/40 bg-hero-black/40 text-hero-sand ' +
    'transition-colors hover:border-hero-peach hover:text-hero-peach';

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        className="relative w-full flex-1 touch-pan-y select-none overflow-hidden"
        style={{ perspective: '1800px' }}
      >
        <div
          ref={ringRef}
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d', transform: `translateZ(${-size.r}px)` }}
        >
          {items.map((item, i) => (
            <div
              key={getKey(item)}
              ref={(el) => { cardRefs.current[i] = el; }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              className="absolute left-1/2 top-1/2 [backface-visibility:hidden]"
              style={{
                width: size.w,
                height: size.h,
                marginLeft: -size.w / 2,
                marginTop: -size.h / 2,
                transform: `rotateY(${i * step}deg) translateZ(${size.r}px)`,
              }}
            >
              {renderItem(item, i, i === front)}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-5">
        <button type="button" className={BUTTON} onClick={() => turn(-1)} aria-label="Previous review">
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
        <p aria-live="polite" className="min-w-16 text-center text-sm tabular-nums text-hero-sand/80">
          {front + 1} / {n}
        </p>
        <button type="button" className={BUTTON} onClick={() => turn(1)} aria-label="Next review">
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>
    </div>
  );
}
