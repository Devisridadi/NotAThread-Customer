import { Color } from 'three';

/** Shared, mutable animation state. Written once per frame, read by every scene layer. */
export interface Motion {
  /** Seconds of animation played. It stands still while paused. */
  time: number;
  /** Smoothed parallax, each axis from -1 to 1. */
  parallaxX: number;
  parallaxY: number;
  /** 0 at the top of the page, 1 once the hero has scrolled away. */
  scroll: number;
}

export type MotionRef = { current: Motion };

/** Brand colours, read from the CSS tokens so the canvas and the page always match. */
export function readPalette(element: Element) {
  const style = getComputedStyle(element);
  const read = (name: string) => new Color(style.getPropertyValue(`--color-${name}`).trim());
  return {
    plum: read('hero-plum'),
    sand: read('hero-sand'),
    lavender: read('hero-lavender'),
    black: read('hero-black'),
    gold: read('gold'),
  };
}

export type Palette = ReturnType<typeof readPalette>;

/** Small seeded generator, so stars and asteroids land in the same places on every visit. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vertex helper shared by the screen-space shaders: CSS pixels to clip space. */
export const TO_CLIP = /* glsl */ `
vec4 toClip(vec2 px, vec2 size) {
  return vec4(px.x / size.x * 2.0 - 1.0, 1.0 - px.y / size.y * 2.0, 0.0, 1.0);
}
`;
