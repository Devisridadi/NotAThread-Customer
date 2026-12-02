'use client';

import { useEffect, useRef } from 'react';
import type { Pose, RocketView } from './rocket-model';

/*
 * The cosmonaut's rocket that flies down the landing page. It sets off from the heart of the
 * hero's galaxy, from behind the logo, small and facing the viewer, and grows as it flies out.
 * After that, scrolling sets where it is heading and it gets there smoothly, never faster than its
 * top speed, nosing up or down, turning to face the way it goes and banking through the turns.
 * Its flames stretch and its rider livens up while it moves. The 3D model loads after the page.
 */

/** Seconds, roughly, to close most of the gap to where it is heading. Higher floats more. */
const EASE_TIME = 0.3;
/** Top speed, in screen heights of path each second. */
const TOP_SPEED = 1.7;
/** How much sideways distance counts towards speed. Lower lets it cross the page more briskly. */
const SIDEWAYS = 0.5;
/** The height on the screen (0 top, 1 bottom) that it flies around. */
const CRUISE = 0.56;
/*
 * It sets off on a crossing this far below that height and arrives as far above it, as a share of
 * the screen. That gives each crossing more scrolling, so it travels across at an unhurried pace.
 */
const SWOOP = 0.3;
/** The distance between points sampled along the path, in pixels. */
const SAMPLE = 6;
/** Its size as it leaves the galaxy's heart, as a share of its full size. */
const DISTANT = 0.2;
/** Must match FRAME in rocket-model.ts: the canvas is this many rocket lengths square. */
const FRAME = 1.45;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Eases into and out of a crossing without hurrying much through the middle. */
const glide = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
/** Moves sideways first, then down: from the galaxy's heart, out past the logo. */
const outward = (t: number) => 1 - (1 - t) ** 2.4;
/** Moves down first, then sideways: on upright screens the logo is too wide to pass beside. */
const downward = (t: number) => t ** 2.2;

/** A crossing: between heights `top` and `bottom` the path moves from one x to another. */
interface Leg {
  top: number;
  bottom: number;
  from: number;
  to: number;
  ease: (t: number) => number;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Route {
  /** Rocket length in pixels. */
  size: number;
  /** Sampled points: height, position across, and weighted distance travelled. */
  ys: number[];
  xs: number[];
  lengths: number[];
  /** Pairs of scroll position and the height the rocket heads for there. */
  marks: [number, number][];
  /** Where it sets off, and the foot of the hero where it is fully grown. */
  launch: number;
  heroBottom: number;
  /**
   * The hero's text, which it passes behind. The logo, tagline and button (`fades`) disappear as the
   * page scrolls, and then no longer hide it.
   */
  cover: { box: Box; fades: boolean }[];
}

/** The value in `to` matching `value` in the rising list `from`, blended between neighbours. */
function lookUp(from: number[], to: number[], value: number): number {
  let low = 0;
  let high = from.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (from[mid]! <= value) low = mid;
    else high = mid;
  }
  const span = from[high]! - from[low]!;
  const t = span > 0 ? clamp((value - from[low]!) / span, 0, 1) : 0;
  return to[low]! + (to[high]! - to[low]!) * t;
}

/** Reads the hero and sections from the page and lays the path past them (see flight-path.tsx). */
function planRoute(frame: HTMLElement): Route | null {
  // A section left off this screen size has no height, and the path skips it.
  const stops = Array.from(frame.querySelectorAll<HTMLElement>('[data-flight]')).filter((stop) => stop.offsetHeight > 0);
  const end = frame.querySelector<HTMLElement>('[data-flight-end]');
  if (stops.length === 0 || !end) return null;

  const outer = frame.getBoundingClientRect();
  const width = frame.clientWidth;
  const screen = window.innerHeight;
  const local = (rect: DOMRect): Box => ({
    left: rect.left - outer.left,
    top: rect.top - outer.top,
    right: rect.right - outer.left,
    bottom: rect.bottom - outer.top,
  });

  // It keeps to the side margin, where the sections' text begins: the first padded column.
  const content = Array.from(frame.querySelectorAll<HTMLElement>('[data-flight] section div')).find(
    (part) => parseFloat(getComputedStyle(part).paddingLeft) > 0,
  );
  const margin = content ? content.getBoundingClientRect().left - outer.left + parseFloat(getComputedStyle(content).paddingLeft) : 0;
  const roomy = margin >= 56;
  const size = roomy ? clamp(margin * 1.1, 80, 120) : 72;
  // Fully on screen, its inner end at most a little way into the text, which is drawn over it.
  // Small screens have no margin: it keeps just inside the edge, whole, so it is always in sight.
  const beside = roomy ? Math.max(size * 0.48, margin - size * 0.5) : size * 0.54;
  const across = (stop: HTMLElement) => (stop.dataset.flight === 'right' ? width - beside : beside);

  const tops = stops.map((stop) => stop.getBoundingClientRect().top - outer.top);
  const ball = end.getBoundingClientRect();
  // Hovering above the ball puts its shadow on it.
  const finish = ball.top - outer.top + ball.height / 2 - size * 0.85;
  const crossing = clamp(screen * 0.52, 300, 480);

  const hero = frame.querySelector<HTMLElement>('[data-hero]');
  const heroBottom = hero ? local(hero.getBoundingClientRect()).bottom : tops[0]!;
  const coreMark = frame.querySelector<HTMLElement>('[data-galaxy-core]');
  const core = coreMark ? local(coreMark.getBoundingClientRect()) : null;
  const cover = Array.from(frame.querySelectorAll<HTMLElement>('[data-hero-focus], [data-hero-front]'))
    .filter((part) => part.getClientRects().length > 0)
    .map((part) => ({ box: local(part.getBoundingClientRect()), fades: part.hasAttribute('data-hero-focus') }));
  const upright = width / screen <= 1.1;

  const launch = core ? clamp(core.top, 0, heroBottom - 1) : tops[0]! + size;
  const legs: Leg[] = [
    // Out of the galaxy to the first side.
    {
      top: launch,
      bottom: Math.max(tops[0]! + crossing / 2, launch + crossing),
      from: core ? core.left : width / 2,
      to: across(stops[0]!),
      ease: core ? (upright ? downward : outward) : glide,
    },
    ...stops.slice(1).map((stop, index) => ({
      top: tops[index + 1]! - crossing / 2,
      bottom: tops[index + 1]! + crossing / 2,
      from: across(stops[index]!),
      to: across(stop),
      ease: glide,
    })),
    { top: finish - crossing, bottom: finish, from: across(stops[stops.length - 1]!), to: width / 2, ease: glide },
  ];

  const xAt = (y: number) => {
    let x = legs[0]!.from;
    for (const leg of legs) {
      if (y < leg.top) break;
      x = leg.from + (leg.to - leg.from) * leg.ease(clamp((y - leg.top) / (leg.bottom - leg.top), 0, 1));
    }
    return x;
  };

  const ys = [launch];
  const xs = [xAt(launch)];
  const lengths = [0];
  for (let y = launch + SAMPLE; ys[ys.length - 1]! < finish; y += SAMPLE) {
    const height = Math.min(y, finish);
    const x = xAt(height);
    lengths.push(lengths[lengths.length - 1]! + Math.hypot(height - ys[ys.length - 1]!, (x - xs[xs.length - 1]!) * SIDEWAYS));
    ys.push(height);
    xs.push(x);
  }

  const marks = legs.flatMap((leg, index): [number, number][] => {
    // A short stretch beside a section limits how much the crossings next to it can borrow.
    const before = index > 0 ? leg.top - legs[index - 1]!.bottom : Infinity;
    const after = index < legs.length - 1 ? legs[index + 1]!.top - leg.bottom : Infinity;
    const swoop = Math.max(0, Math.min(screen * SWOOP, before * 0.7, after * 0.7));
    return [
      [leg.top - CRUISE * screen - swoop / 2, leg.top],
      [leg.bottom - CRUISE * screen + swoop / 2, leg.bottom],
    ];
  });
  // At the top of the page it waits in the galaxy's heart, and sets off with the first scroll.
  marks[0] = [0, launch];
  marks[1]![0] = Math.max(marks[1]![0], screen * 0.4);
  // The scroll positions must keep rising, and the last one must be reachable.
  const furthest = frame.offsetHeight - screen;
  for (let i = marks.length - 1; i >= 1; i -= 1) {
    marks[i]![0] = Math.min(marks[i]![0], i === marks.length - 1 ? furthest : marks[i + 1]![0] - 1);
  }

  return { size, ys, xs, lengths, marks, launch, heroBottom, cover };
}

/** True when this device should draw the rocket at all. */
function canFly(): boolean {
  const device = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (device.connection?.saveData) return false;
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

export function FlightCraft() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const shadow = shadowRef.current;
    const frame = root?.closest<HTMLElement>('[data-landing]');
    if (!root || !canvas || !shadow || !frame) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !canFly()) return;

    let view: RocketView | null = null;
    let route: Route | null = null;
    let request = 0;
    let last = 0;
    let cancelled = false;
    /** Weighted distance travelled, and its rate. */
    let at = 0;
    let rate = 0;
    let shown: { x: number; y: number } | null = null;
    // Smoothed velocity in page pixels per second, and how it is held.
    let speedX = 0;
    let speedY = 0;
    let facing = -1;
    /** Which way it faces, eased: 1 right, -1 left, near 0 nose-on to the viewer mid-turn. */
    let side = -1;
    const pose: Pose = { yaw: Math.PI / 2, pitch: 0, roll: 0, lift: 0, thrust: 1, mirror: true };
    let clock = 0;

    const draw = (now: number) => {
      request = 0;
      if (!route || !view) return;
      const { size, ys, xs, lengths, marks, launch, heroBottom, cover } = route;
      const step = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      clock += step;
      const scroll = window.scrollY;
      const screen = window.innerHeight;
      const heading = lookUp(marks.map((mark) => mark[0]), marks.map((mark) => mark[1]), scroll);
      const goal = lookUp(ys, lengths, heading);

      // Critically damped easing with a top speed, so it never overshoots or races.
      const pull = 2 / EASE_TIME;
      const k = pull * step;
      const decay = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
      const reach = TOP_SPEED * screen * EASE_TIME;
      const gap = clamp(at - goal, -reach, reach);
      const drive = (rate + pull * gap) * step;
      rate = (rate - pull * drive) * decay;
      at = at - gap + (gap + drive) * decay;

      // Left far behind, as after a long jump, it rejoins from just beyond the screen's edge.
      let y = lookUp(lengths, ys, at);
      if (y > heroBottom && (y < scroll - screen * 0.3 || y > scroll + screen * 1.3)) {
        at = lookUp(ys, lengths, y < scroll ? scroll - screen * 0.15 : scroll + screen * 1.15);
        rate = 0;
        y = lookUp(lengths, ys, at);
        shown = null;
      }
      const x = lookUp(lengths, xs, at);

      const ease = Math.min(1, step * 5);
      speedX += ((shown ? (x - shown.x) / step : 0) - speedX) * ease;
      speedY += ((shown ? (y - shown.y) / step : 0) - speedY) * ease;
      shown = { x, y };
      const speed = Math.hypot(speedX, speedY);
      if (Math.abs(speedX) > 60) facing = Math.sign(speedX);

      // Out of the galaxy: growing, and turning from facing the viewer to the way it flies.
      const out = clamp((y - launch) / Math.max(1, heroBottom - launch), 0, 1);
      const scale = mix(DISTANT, 1, 1 - (1 - out) ** 2);
      // The rider sits sideways, facing the viewer when the nose points right. Flying left, the
      // model is mirrored rather than turned round, so he never shows his back. A turn passes
      // through nose-on, where the swap does not show.
      const turn = facing - side;
      side += turn * Math.min(1, step * 3.5);
      const across = Math.abs(side) * smooth(0, 0.6, out);
      const yaw = -(Math.PI / 2) * (1 - across) - 0.45 * across;
      pose.mirror = side < 0;
      pose.yaw = pose.mirror ? -yaw : yaw;
      const climb = speed > 40 ? Math.atan2(-speedY, Math.abs(speedX)) : 0;
      const pitchGoal = clamp(climb * 0.55, -0.5, 0.4) * smooth(0.15, 0.6, out) - 0.06;
      pose.pitch += (pitchGoal - pose.pitch) * Math.min(1, step * 4);
      pose.roll += (clamp(turn * 0.45, -0.5, 0.5) + Math.sin(clock * 1.3) * 0.05 - pose.roll) * Math.min(1, step * 4);
      pose.lift = Math.sin(clock * 1.8) * 0.025;
      const effort = clamp(speed / 700, 0, 1);
      pose.thrust = 1 + effort * 0.7 + Math.sin(clock * 23) * 0.04;

      // Behind the hero's text: hidden while over it, seen again as it comes out from behind.
      let visible = smooth(0, 0.05, out);
      const half = (size * scale) / 2;
      const logo = clamp(1 - (scroll / heroBottom) * 1.15, 0, 1);
      for (const { box, fades } of cover) {
        const outside = Math.max(box.left - (x + half), x - half - box.right, box.top - (y + half * 0.7), y - half * 0.7 - box.bottom);
        visible *= 1 - (1 - smooth(-half * 0.35, half * 0.15, outside)) * (fades ? logo : 1);
      }

      const box = size * FRAME;
      root.style.transform = `translate3d(${(x - box / 2).toFixed(2)}px, ${(y - box / 2).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      root.style.opacity = visible.toFixed(3);
      shadow.style.transform = `translate(-50%, ${(-pose.lift * size).toFixed(2)}px) scale(${(1 - pose.lift * 3).toFixed(3)})`;

      const onScreen = y > scroll - box && y < scroll + screen + box;
      if (onScreen && visible > 0.01) view.draw(step * (1 + effort * 1.2), pose);
      const moving = Math.abs(goal - at) > 0.3 || Math.abs(rate) > 1 || Math.abs(turn) > 0.01;
      if (moving || (onScreen && visible > 0.01)) request = window.requestAnimationFrame(draw);
    };

    const wake = () => {
      if (request || !view || reduced.matches) return;
      last = performance.now();
      request = window.requestAnimationFrame(draw);
    };

    const plan = () => {
      if (reduced.matches) return;
      const held = route && shown ? shown.y : null;
      route = planRoute(frame);
      if (!route) return;
      const box = route.size * FRAME;
      root.style.width = `${box}px`;
      root.style.height = `${box}px`;
      view?.resize(box);
      // On first sight it is already where it belongs; after a resize it stays at its height.
      const { marks, ys, lengths } = route;
      const height = held ?? lookUp(marks.map((mark) => mark[0]), marks.map((mark) => mark[1]), window.scrollY);
      at = lookUp(ys, lengths, height);
      rate = 0;
      shown = null;
      wake();
    };

    // The model waits until the page has loaded and the browser is free.
    let idle = 0;
    const load = () => {
      const begin = () =>
        import('./rocket-model')
          .then(({ createRocket }) => createRocket(canvas))
          .then((created) => {
            if (cancelled) return created.dispose();
            view = created;
            plan();
          })
          // Without the model the page simply has no rocket.
          .catch(() => undefined);
      // Safari lacks requestIdleCallback.
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(begin, { timeout: 2500 }) : window.setTimeout(begin, 400);
    };
    if (document.readyState === 'complete') load();
    else window.addEventListener('load', load, { once: true });

    const observer = new ResizeObserver(plan);
    observer.observe(frame);
    window.addEventListener('resize', plan);
    window.addEventListener('scroll', wake, { passive: true });
    reduced.addEventListener('change', plan);
    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      window.removeEventListener('load', load);
      observer.disconnect();
      window.cancelAnimationFrame(request);
      window.removeEventListener('resize', plan);
      window.removeEventListener('scroll', wake);
      reduced.removeEventListener('change', plan);
      view?.dispose();
    };
  }, []);

  return (
    // Over the hero, which it flies out of, and under every section after it, so it never covers
    // their text. Hidden until the model has loaded.
    <div ref={rootRef} aria-hidden="true" data-flight-craft="" className="pointer-events-none absolute left-0 top-0 opacity-0 will-change-transform">
      {/* A soft shadow below, ringed by the flames' glow so it reads on a dark sky. */}
      <span
        ref={shadowRef}
        className="absolute left-1/2 top-[78%] block h-[9%] w-[52%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.75),rgb(0_0_0/0.45)_45%,color-mix(in_srgb,var(--color-hero-peach)_22%,transparent)_70%,transparent)]"
      />
      <canvas ref={canvasRef} className="relative block size-full" />
    </div>
  );
}
