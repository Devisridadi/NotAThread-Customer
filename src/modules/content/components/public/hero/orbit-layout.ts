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
  /** Brightness of the path. Two lead and two stay faint, as in the artwork. */
  glow: number;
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

interface OrbitSpec {
  /** Seconds taken for one revolution. */
  period: number;
  depth: number;
  glow: number;
  /** Cut-out size in artwork pixels. */
  box: [number, number];
  halo: Halo | null;
  /* Upright artwork: at `phase` the path passes exactly where the mock-up shows the piece. */
  wide: { rx: number; ry: number; tilt: number; phase: number };
  /* Upright screens: fractions of the free area, with the piece above or below the text. */
  tall: { sx: number; sy: number; tilt: number; phase: number };
}

const SPECS: OrbitSpec[] = [
  {
    period: 72, depth: 150, glow: 0.55, box: [220, 141], halo: { rx: 138, ry: 38, tilt: -27 * DEGREE, dx: -8, dy: 8 },
    wide: { rx: 560, ry: 227, tilt: -11 * DEGREE, phase: 4.152 },
    tall: { sx: 0.9, sy: 0.94, tilt: -0.06, phase: 4.1 },
  },
  {
    period: 88, depth: 190, glow: 1.2, box: [222, 191], halo: null,
    wide: { rx: 610, ry: 222, tilt: 5 * DEGREE, phase: 2.392 },
    tall: { sx: 1, sy: 1, tilt: 0.05, phase: 2.2 },
  },
  {
    period: 101, depth: 130, glow: 0.55, box: [197, 158], halo: { rx: 156, ry: 42, tilt: -27 * DEGREE, dx: 18, dy: -6 },
    wide: { rx: 590, ry: 254, tilt: 1 * DEGREE, phase: 5.546 },
    tall: { sx: 0.95, sy: 1, tilt: 0.04, phase: 5.35 },
  },
  {
    period: 116, depth: 170, glow: 0.95, box: [228, 150], halo: { rx: 212, ry: 50, tilt: -14 * DEGREE, dx: 26, dy: -4 },
    wide: { rx: 640, ry: 237, tilt: -4 * DEGREE, phase: 0.813 },
    tall: { sx: 1, sy: 0.95, tilt: -0.03, phase: 0.95 },
  },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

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

export function computeLayout(size: Size, focus: FocusBox, count: number): SceneLayout {
  const tall = isTall(size);
  const art = artworkRect(size);

  // Upright screens: the band between the header and the scroll cue and highlights.
  const longest = clamp(size.width * 0.28, 84, 220);
  const top = 64 + longest * 0.42;
  const bottom = size.height - 150 - longest * 0.2;
  const reachX = size.width / 2 - longest * 0.52;
  const reachY = Math.max(90, (bottom - top) / 2);

  // Squarer landscape screens crop the artwork's sides, so the paths are narrowed to stay in view.
  const squeeze = clamp((size.width / 2 - 110 * art.scale) / (620 * art.scale), 0.72, 1);

  const orbits = Array.from({ length: count }, (_, index): Orbit => {
    const spec = SPECS[index % SPECS.length]!;
    const scale = tall ? longest / 225 : art.scale;
    const path = tall ? spec.tall : spec.wide;
    return {
      centre: tall
        ? { x: size.width / 2, y: (top + bottom) / 2 }
        : { x: art.left + 818 * art.scale, y: art.top + 402 * art.scale },
      rx: tall ? reachX * spec.tall.sx : spec.wide.rx * art.scale * squeeze,
      ry: tall ? reachY * spec.tall.sy : spec.wide.ry * art.scale,
      tilt: path.tilt,
      phase: path.phase,
      sway: tall ? 0.02 : 0.035,
      swayRate: TAU / (70 + index * 13),
      speed: TAU / spec.period,
      depth: spec.depth * (tall ? 0.7 : 1),
      glow: spec.glow,
      width: spec.box[0] * scale,
      height: spec.box[1] * scale,
      halo: spec.halo && {
        rx: spec.halo.rx * scale,
        ry: spec.halo.ry * scale,
        tilt: spec.halo.tilt,
        dx: spec.halo.dx * scale,
        dy: spec.halo.dy * scale,
      },
    };
  });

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

/** Opacity of a cut-out. Phones have less room beside the text, so pieces fade less there. */
export function cutoutOpacity(visible: number, tall: boolean): number {
  const floor = tall ? 0.3 : 0.14;
  return floor + (1 - floor) * visible;
}

/** 0 when a cut-out is behind the heading and button, 1 when it is clear of them. */
export function clearance(x: number, y: number, orbit: Orbit, focus: FocusBox): number {
  const dx = Math.abs(x - focus.cx) / (focus.halfWidth + orbit.width * 0.3);
  const dy = Math.abs(y - focus.cy) / (focus.halfHeight + orbit.height * 0.3);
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
