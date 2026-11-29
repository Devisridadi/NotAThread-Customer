import type { HeroScenery } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';

/*
 * Pure geometry shared by the backdrop, the still picture and the 3D scene, so all three line up.
 * Units are CSS pixels from the top left of the hero unless a name says "artwork".
 */

export interface Size {
  width: number;
  height: number;
}

/** The area covered by the star, name, tagline and button. */
export interface FocusBox {
  cx: number;
  cy: number;
  halfWidth: number;
  halfHeight: number;
}

/** The small ring that travels with a cut-out, relative to its centre. */
export interface Halo {
  rx: number;
  ry: number;
  tilt: number;
  dx: number;
  dy: number;
}

export interface Orbit {
  centre: { x: number; y: number };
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
  /** Size of the cut-out at its starting point. */
  width: number;
  height: number;
  halo: Halo | null;
  /** Brightness of the path. */
  glow: number;
  /** Which shared path the piece rides. Pieces on the same path move together. */
  ring: number;
  /** Only the first piece on each path draws it. */
  drawsPath: boolean;
}

export interface SceneLayout {
  size: Size;
  focus: FocusBox;
  /** Phones and other upright screens use their own orbits. */
  tall: boolean;
  orbits: Orbit[];
}

export const CAMERA_DISTANCE = 1200;
/** The size the approved artwork was drawn at. The overscan leaves room for parallax. */
export const ARTWORK = { width: 1672, height: 941, overscan: 1.015 } as const;
/** The spiral in the artwork: its centre, the angle of its long axis and how flat it appears. */
export const SPIRAL = { x: 855 / ARTWORK.width, y: 390 / ARTWORK.height, tilt: -0.28, ratio: 0.45 } as const;

const TAU = Math.PI * 2;
const DEGREE = Math.PI / 180;

/** One of the two shared paths. Every piece rides one of them. */
interface RingSpec {
  depth: number;
  glow: number;
  wide: { rx: number; ry: number; tilt: number };
  /* Upright screens: fractions of the free area. */
  tall: { sx: number; sy: number; tilt: number };
}

const RINGS: RingSpec[] = [
  { depth: 170, glow: 1.15, wide: { rx: 625, ry: 255, tilt: -6 * DEGREE }, tall: { sx: 0.92, sy: 0.94, tilt: -0.05 } },
  { depth: 150, glow: 0.8, wide: { rx: 700, ry: 278, tilt: 3 * DEGREE }, tall: { sx: 1, sy: 1, tilt: 0.04 } },
];

/** Seconds per revolution. Shared by every piece so the gaps between them never close. */
const PERIOD = 96;
/** Where the first piece starts; the others follow a quarter turn apart. */
const START = Math.PI / 4;

/** Cut-out sizes in artwork pixels, in the order the pieces are given. */
const BOXES: [number, number][] = [
  [220, 141],
  [222, 191],
  [197, 158],
  [228, 150],
];

/*
 * Room kept free on landscape screens so no piece ever covers text or a control: the fixed header
 * (`h-16`) above, and the scroll cue below. Mirrors hero-section.tsx.
 */
const HEADER = 64;
const FOOT = 76;
/** Pieces shrink in these steps until they fit; below the last they would be too small to read. */
const FITS = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5];
/** At each size, how much of the artwork's tilt to try: flatter paths pass the text more easily. */
const LEANS = [1, 0.6, 0.3];
/** How far past their size in the artwork the paths may stretch to get around the text. */
const STRETCH = 1.15;
/** The share of a cut-out's box its picture fills; the corners are transparent. */
const SOLID = 0.86;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** How much larger than at its starting point a piece looks at `angle`. Nearer is larger. */
const perspective = (orbit: Orbit, angle: number) =>
  (CAMERA_DISTANCE - Math.sin(orbit.phase) * orbit.depth) / (CAMERA_DISTANCE - Math.sin(angle) * orbit.depth);

/** Must agree with the `max-aspect-ratio: 11/10` rules in the hero's CSS. */
export const isTall = (size: Size) => size.width / size.height <= 1.1;

/** Where the artwork lands: it covers the hero and stays centred. Mirrors hero-backdrop.tsx. */
export function artworkRect(size: Size) {
  const aspect = ARTWORK.width / ARTWORK.height;
  const width = ARTWORK.overscan * Math.max(size.width, size.height * aspect);
  const height = width / aspect;
  return {
    left: (size.width - width) / 2,
    top: (size.height - height) / 2,
    width,
    height,
    scale: width / ARTWORK.width,
  };
}

/**
 * The paths for one screen. On landscape screens `fit` shrinks the pieces, `lean` flattens the
 * paths, and they are as tall as the room between the header and the scroll cue allows.
 */
function buildOrbits(size: Size, focus: FocusBox, count: number, fit: number, lean: number): Orbit[] {
  const tall = isTall(size);
  const art = artworkRect(size);

  // Upright screens: the band between the header and the highlights.
  const longest = clamp(size.width * 0.28, 84, 220);
  const top = HEADER + longest * 0.45;
  const bottom = size.height - 104 - longest * 0.4;
  const reachX = size.width / 2 - longest * 0.52;
  const reachY = Math.max(90, (bottom - top) / 2);

  // Squarer landscape screens crop the artwork's sides, so the paths are narrowed to stay in view.
  const squeeze = clamp((size.width / 2 - 110 * art.scale) / (620 * art.scale), 0.72, 1);

  // Pieces alternate between the two paths and sit an equal step apart, so they never meet.
  const step = (Math.PI * 2) / Math.max(count, 1);
  const orbits = Array.from({ length: count }, (_, index): Orbit => {
    const ring = index % RINGS.length;
    const spec = RINGS[ring]!;
    const box = BOXES[index % BOXES.length]!;
    const scale = tall ? longest / 225 : art.scale * fit;
    return {
      centre: { x: tall ? size.width / 2 : art.left + 818 * art.scale, y: (top + bottom) / 2 },
      rx: tall ? reachX * spec.tall.sx : spec.wide.rx * art.scale * squeeze,
      ry: tall ? reachY * spec.tall.sy : spec.wide.ry * art.scale,
      tilt: tall ? spec.tall.tilt : spec.wide.tilt,
      phase: START + index * step,
      sway: tall ? 0.02 : 0.035,
      swayRate: TAU / (70 + ring * 13),
      speed: TAU / PERIOD,
      depth: spec.depth * (tall ? 0.7 : 1),
      glow: spec.glow,
      width: box[0] * scale,
      height: box[1] * scale,
      halo: null,
      ring,
      drawsPath: index < RINGS.length,
    };
  });
  if (tall) return orbits;

  // How far the pieces reach above the top of their path and below its bottom.
  const reach = (angle: number) =>
    Math.max(0, ...orbits.map((orbit) => (orbit.height * SOLID * perspective(orbit, angle)) / 2));
  const above = reach(-Math.PI / 2);
  const below = reach(Math.PI / 2);
  const ceiling = HEADER + above;
  const floor = size.height - FOOT - below;
  // Half the height the larger path may take, and the same figure for each path in the artwork.
  const room = Math.max(0, (floor - ceiling) / 2);
  const drawn = RINGS.map(({ wide }) => Math.hypot(wide.rx * Math.sin(wide.tilt), wide.ry * Math.cos(wide.tilt)));
  const largest = Math.max(...drawn);
  const half = Math.min(room, largest * art.scale * STRETCH);
  // Centred on the brand block, as far as the header and the foot allow.
  const middle = clamp(focus.cy + (above - below) / 2, ceiling + half, Math.max(ceiling + half, floor - half));

  return orbits.map((orbit) => {
    // This path's share of the height, including the rise its tilt adds. Flat screens tilt less.
    const extent = (half * drawn[orbit.ring]!) / largest;
    const limit = Math.asin(Math.min(1, (extent * 0.6) / orbit.rx));
    const tilt = Math.sign(orbit.tilt) * Math.min(Math.abs(orbit.tilt) * lean, limit);
    const slope = Math.abs(tilt) + orbit.sway;
    const ry = Math.sqrt(Math.max((extent * 0.5) ** 2, extent ** 2 - (orbit.rx * Math.sin(slope)) ** 2)) / Math.cos(slope);
    return { ...orbit, centre: { x: orbit.centre.x, y: middle }, tilt, ry };
  });
}

/** True when no piece, anywhere on its path, covers the header or any part of the brand block. */
function isClear(orbits: Orbit[], size: Size, keepOut: FocusBox[]): boolean {
  const header = HEADER;
  return orbits.every((orbit) =>
    [-orbit.sway, orbit.sway].every((sway) =>
      Array.from({ length: 120 }, (_, i) => (i / 120) * TAU).every((angle) => {
        const point = orbitPoint(orbit, orbit.centre, angle, orbit.tilt + sway);
        const near = (SOLID * perspective(orbit, angle)) / 2;
        const halfWidth = orbit.width * near;
        const halfHeight = orbit.height * near;
        const onHeader = point.y - halfHeight < header - 1;
        const onBrand = keepOut.some(
          (box) =>
            Math.abs(point.x - box.cx) < box.halfWidth + halfWidth &&
            Math.abs(point.y - box.cy) < box.halfHeight + halfHeight,
        );
        return !onHeader && !onBrand;
      }),
    ),
  );
}

/** The largest, most tilted paths that keep clear. The last ones tried if none does. */
function clearOrbits(size: Size, focus: FocusBox, count: number, keepOut: FocusBox[]): Orbit[] {
  let orbits: Orbit[] = [];
  for (const fit of FITS) {
    for (const lean of LEANS) {
      orbits = buildOrbits(size, focus, count, fit, lean);
      if (isClear(orbits, size, keepOut)) return orbits;
    }
  }
  return orbits;
}

/** `keepOut` holds the star, logo, tagline and button one by one, so pieces may pass between them. */
export function computeLayout(size: Size, focus: FocusBox, count: number, keepOut: FocusBox[] = [focus]): SceneLayout {
  const tall = isTall(size);
  // Upright screens are narrower than the brand block, so there pieces pass behind it, faded.
  const orbits = tall ? buildOrbits(size, focus, count, 1, 1) : clearOrbits(size, focus, count, keepOut);

  return { size, focus, tall, orbits };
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

/** Opacity of a cut-out. On phones pieces cross behind the logo, so they nearly vanish there. */
export function cutoutOpacity(visible: number, tall: boolean): number {
  const floor = tall ? 0.1 : 0.14;
  return floor + (1 - floor) * visible;
}

/** 0 when a cut-out is behind the heading and button, 1 when it is clear of them. */
export function clearance(x: number, y: number, orbit: Orbit, focus: FocusBox, tall: boolean): number {
  // Upright screens start fading a piece a little earlier, as pieces cross the brand block there.
  const reach = tall ? 0.38 : 0.3;
  const dx = Math.abs(x - focus.cx) / (focus.halfWidth + orbit.width * reach);
  const dy = Math.abs(y - focus.cy) / (focus.halfHeight + orbit.height * reach);
  const distance = (dx ** 4 + dy ** 4) ** 0.25;
  const t = clamp((distance - 0.84) / 0.2, 0, 1);
  return t * t * (3 - 2 * t);
}

/** Screen box (centre and size) of a piece of scenery. */
export function sceneryBox(size: Size, item: HeroScenery) {
  if (isTall(size)) {
    // The artwork's sides are cropped, so scenery keeps its relative place on the screen instead.
    const scale = (size.height / ARTWORK.height) * 0.75;
    return {
      x: (item.x / ARTWORK.width) * size.width,
      y: (item.y / ARTWORK.height) * size.height,
      width: item.width * scale,
      height: item.height * scale,
    };
  }
  const art = artworkRect(size);
  return {
    x: art.left + item.x * art.scale,
    y: art.top + item.y * art.scale,
    width: item.width * art.scale,
    height: item.height * art.scale,
  };
}

/** The horizon on upright screens, bottom left. Mirrors hero-backdrop.tsx. */
export function horizonBox(size: Size, image: FileRef) {
  const width = size.width * 1.25;
  const height = (width * (image.height ?? 1)) / (image.width ?? 1);
  return { x: width / 2, y: size.height - height / 2, width, height };
}
