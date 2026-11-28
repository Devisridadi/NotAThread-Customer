import type { FileRef } from '@nat/contracts/entities';

/*
 * Pure geometry shared by the server-rendered backdrop, the static fallback and the 3D scene,
 * so all three line up exactly. Units are CSS pixels from the top left of the hero.
 */

export interface OrbitItem {
  slug: string;
  name: string;
  image: FileRef;
}

export interface Size {
  width: number;
  height: number;
}

/** The area covered by the logo, tagline and button. */
export interface FocusBox {
  cx: number;
  cy: number;
  halfWidth: number;
  halfHeight: number;
}

export interface Orbit {
  rx: number;
  ry: number;
  /** Rotation of the ellipse on screen, in radians. */
  tilt: number;
  /** How far the ring slowly rocks around its tilt, in radians. */
  sway: number;
  swayRate: number;
  /** Radians per second. */
  speed: number;
  phase: number;
  /** Distance travelled towards and away from the camera. */
  depth: number;
}

export interface SceneLayout {
  size: Size;
  focus: FocusBox;
  /** What the orbits circle: level with the brand block, centred in the free height. */
  centre: { x: number; y: number };
  narrow: boolean;
  /** Longest side of a cut-out at zero depth. */
  productSize: number;
  orbits: Orbit[];
}

export const CAMERA_DISTANCE = 1200;
const HEADER_HEIGHT = 64;
const TAU = Math.PI * 2;

/* The same numbers drive the CSS in hero-backdrop.tsx. */
export const BACKDROP = { overscanX: 1.06, overscanY: 1.05, anchorX: 0.5, anchorY: 0.42 } as const;

/** One entry per orbit, inner to outer. `period` is the seconds taken for one revolution. */
const ORBITS = [
  { sx: 0.8, sy: 0.92, tilt: -0.2, period: 48, phase: 3.75, depth: 170 },
  { sx: 0.88, sy: 0.98, tilt: 0.15, period: 61, phase: 5.8, depth: 130 },
  { sx: 0.94, sy: 0.9, tilt: -0.08, period: 74, phase: 0.75, depth: 230 },
  { sx: 1, sy: 0.95, tilt: 0.22, period: 88, phase: 2.55, depth: 190 },
  { sx: 0.97, sy: 1, tilt: -0.13, period: 103, phase: 4.75, depth: 150 },
] as const;

/** Space at the foot that cut-outs keep out of: the overlapping next section, and on phones the highlights. */
const FOOT_WIDE = 32;
const FOOT_NARROW = 92;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function backdropRect(size: Size, aspect: number, focus: { x: number; y: number }) {
  const width = Math.max(BACKDROP.overscanX * size.width, BACKDROP.overscanY * size.height * aspect);
  const height = width / aspect;
  return {
    left: BACKDROP.anchorX * size.width - focus.x * width,
    top: BACKDROP.anchorY * size.height - focus.y * height,
    width,
    height,
  };
}

export function computeLayout(size: Size, focus: FocusBox, count: number): SceneLayout {
  const narrow = size.width < 768;
  const productSize = clamp(Math.min(size.width, size.height) * (narrow ? 0.19 : 0.165), 62, 165);

  // The band that the centre of a cut-out may travel in, between the header and the foot.
  const margin = productSize * 0.5;
  const top = HEADER_HEIGHT + margin * 1.12;
  const bottom = size.height - (narrow ? FOOT_NARROW : FOOT_WIDE) - margin * 0.8;
  const centreY = (top + bottom) / 2;
  const reachY = Math.max(80, (bottom - top) / 2);
  const reachX = Math.max(
    80,
    Math.min(Math.min(focus.cx, size.width - focus.cx) - margin * 0.95, reachY * 1.95),
  );

  const orbits = Array.from({ length: count }, (_, index): Orbit => {
    const spec = ORBITS[index % ORBITS.length]!;
    // Tall, narrow screens need nearly upright ellipses to stay on screen.
    const tilt = spec.tilt * (narrow ? 0.35 : 1);
    const c = Math.cos(tilt) ** 2;
    const s = Math.sin(tilt) ** 2;
    const extentX = reachX * (narrow ? 0.9 + spec.sx * 0.1 : spec.sx);
    const extentY = reachY * spec.sy;
    // Solve for the semi-axes whose rotated bounding box is exactly extentX by extentY.
    const rx = Math.sqrt(Math.max((extentX ** 2 * c - extentY ** 2 * s) / (c - s), (extentX * 0.6) ** 2));
    const ry = Math.sqrt(Math.max((extentY ** 2 * c - extentX ** 2 * s) / (c - s), (extentY * 0.55) ** 2));

    return {
      rx,
      ry,
      tilt,
      sway: narrow ? 0.025 : 0.06,
      swayRate: TAU / (70 + index * 13),
      speed: TAU / spec.period,
      phase: spec.phase,
      depth: spec.depth * (narrow ? 0.7 : 1),
    };
  });

  return { size, focus, centre: { x: focus.cx, y: centreY }, narrow, productSize, orbits };
}

export function orbitTilt(orbit: Orbit, time: number): number {
  return orbit.tilt + orbit.sway * Math.sin(time * orbit.swayRate);
}

/** Screen position and depth of a body at `angle`. The lower half of an orbit is nearer. */
export function orbitPoint(orbit: Orbit, centre: { x: number; y: number }, angle: number, tilt: number) {
  const x = Math.cos(angle) * orbit.rx;
  const y = Math.sin(angle) * orbit.ry;
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  return {
    x: centre.x + x * c - y * s,
    y: centre.y + x * s + y * c,
    z: Math.sin(angle) * orbit.depth,
  };
}

/** Opacity of a cut-out. Phones have less room beside the text, so pieces fade less there. */
export function cutoutOpacity(visible: number, narrow: boolean): number {
  const floor = narrow ? 0.3 : 0.14;
  return floor + (1 - floor) * visible;
}

/** 0 when a cut-out is behind the logo and text, 1 when it is clear of them. */
export function clearance(x: number, y: number, layout: SceneLayout): number {
  const { focus, productSize } = layout;
  const dx = Math.abs(x - focus.cx) / (focus.halfWidth + productSize * 0.32);
  const dy = Math.abs(y - focus.cy) / (focus.halfHeight + productSize * 0.42);
  const distance = (dx ** 4 + dy ** 4) ** 0.25;
  const t = clamp((distance - 0.88) / 0.24, 0, 1);
  return t * t * (3 - 2 * t);
}

/** Width and height of a cut-out whose longest side is `longest`. */
export function fitCutout(image: FileRef, longest: number): Size {
  const width = image.width ?? 1;
  const height = image.height ?? 1;
  const scale = longest / Math.max(width, height);
  return { width: width * scale, height: height * scale };
}
