/**
 * The sky under the landing hero: a calm deep-space gradient, soft nebula clouds that change down
 * the page, and three layers of small stars. It is one piece from the collections to the footer and
 * scrolls with the page, so there are no seams or repeating tiles.
 *
 * Everything is CSS and SVG drawn once on the server. Nothing moves, uses `filter` or a fixed
 * layer, so scrolling only shifts pixels that are already painted. The parent must be `relative
 * isolate`; the layer starts where the hero ends, which is black, so the join does not show.
 */

/* Rose gold is not a theme token: it is the hero's peach deepened towards the plum. */
const ROSE_GOLD = 'color-mix(in srgb, var(--color-hero-peach) 70%, #b76e79)';

interface Cloud {
  /** Distance down the layer, as a share of its height. */
  top: number;
  /** Centre across the page, as a share of its width. */
  left: number;
  /** Size, in rem; clouds are wider than tall. */
  width: number;
  height: number;
  colour: string;
  /** Strength at the centre, 0 to 100. */
  strength: number;
}

/* Alternating sides and colours, so every screenful of the page looks a little different. */
const CLOUDS: Cloud[] = [
  { top: 3, left: 80, width: 80, height: 48, colour: 'var(--color-hero-lavender)', strength: 26 },
  { top: 9, left: 10, width: 70, height: 44, colour: 'var(--color-hero-plum)', strength: 100 },
  { top: 17, left: 62, width: 60, height: 34, colour: ROSE_GOLD, strength: 15 },
  { top: 27, left: 18, width: 84, height: 50, colour: 'var(--color-hero-lavender)', strength: 24 },
  { top: 37, left: 88, width: 76, height: 46, colour: 'var(--color-hero-plum)', strength: 100 },
  { top: 46, left: 44, width: 64, height: 34, colour: 'var(--color-hero-peach)', strength: 12 },
  { top: 56, left: 6, width: 78, height: 48, colour: 'var(--color-hero-lavender)', strength: 24 },
  { top: 66, left: 76, width: 80, height: 50, colour: ROSE_GOLD, strength: 16 },
  { top: 77, left: 26, width: 84, height: 50, colour: 'var(--color-hero-plum)', strength: 100 },
  { top: 86, left: 82, width: 70, height: 42, colour: 'var(--color-hero-lavender)', strength: 20 },
];

/* A small fixed random sequence, so the server and the browser draw the same stars. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

interface StarLayer {
  seed: number;
  count: number;
  /** Radius in pixels; positions are shares of the page, so stars stay round at any size. */
  radius: [number, number];
  opacity: [number, number];
  colour: string;
}

const STAR_LAYERS: StarLayer[] = [
  { seed: 11, count: 700, radius: [0.5, 0.85], opacity: [0.3, 0.6], colour: 'var(--color-hero-sand)' },
  { seed: 23, count: 240, radius: [0.8, 1.2], opacity: [0.45, 0.8], colour: 'var(--color-hero-lavender)' },
  { seed: 37, count: 70, radius: [1.1, 1.7], opacity: [0.65, 0.95], colour: 'var(--color-hero-peach)' },
];

const round = (value: number) => Math.round(value * 1000) / 1000;

function starsFor({ seed, count, radius, opacity }: StarLayer) {
  const next = random(seed);
  const between = ([low, high]: [number, number]) => round(low + next() * (high - low));
  return Array.from({ length: count }, () => ({
    x: round(next() * 100),
    y: round(next() * 100),
    r: between(radius),
    o: between(opacity),
  }));
}

const STARS = STAR_LAYERS.map((layer) => ({ colour: layer.colour, stars: starsFor(layer) }));

/* Black where the hero ends, deep plum through the middle, black again under the footer. */
const BASE =
  'linear-gradient(to bottom, var(--color-hero-black) 0%, ' +
  'color-mix(in srgb, var(--color-hero-plum) 38%, var(--color-hero-black)) 14%, ' +
  'color-mix(in srgb, var(--color-hero-plum) 24%, var(--color-hero-black)) 34%, ' +
  'color-mix(in srgb, var(--color-hero-plum) 44%, var(--color-hero-black)) 55%, ' +
  'color-mix(in srgb, var(--color-hero-plum) 26%, var(--color-hero-black)) 78%, ' +
  'var(--color-hero-black) 100%)';

export function DeepSpace({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden ${className}`}
      style={{ backgroundImage: BASE }}
    >
      {CLOUDS.map((cloud) => (
        <div
          key={`${cloud.top}-${cloud.left}`}
          className="absolute max-w-[160vw] -translate-x-1/2 -translate-y-1/2"
          style={{
            top: `${cloud.top}%`,
            left: `${cloud.left}%`,
            width: `${cloud.width}rem`,
            height: `${cloud.height}rem`,
            // Several stops give a soft edge without a blur filter.
            backgroundImage:
              `radial-gradient(closest-side, color-mix(in srgb, ${cloud.colour} ${cloud.strength}%, transparent) 0%, ` +
              `color-mix(in srgb, ${cloud.colour} ${round(cloud.strength * 0.55)}%, transparent) 40%, ` +
              `color-mix(in srgb, ${cloud.colour} ${round(cloud.strength * 0.18)}%, transparent) 70%, transparent 100%)`,
          }}
        />
      ))}
      {STARS.map(({ colour, stars }, layer) => (
        <svg key={layer} className="absolute inset-0 size-full" style={{ fill: colour }}>
          {stars.map((star, index) => (
            <circle key={index} cx={`${star.x}%`} cy={`${star.y}%`} r={star.r} opacity={star.o} />
          ))}
        </svg>
      ))}
    </div>
  );
}
