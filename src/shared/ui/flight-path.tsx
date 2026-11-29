import type { ReactNode } from 'react';

/*
 * The landing page's flight path. A small saucer (flight-craft.tsx) travels down the page along an
 * invisible line: beside each section on one side, crossing to the other between sections, and
 * ending above a ball of yarn. These pieces only mark where it goes.
 */

export type FlightSide = 'left' | 'right';

/** A section, with the side the saucer passes it on. */
export function FlightStop({ side, children }: { side: FlightSide; children: ReactNode }) {
  return (
    <div data-flight={side} className="relative">
      {children}
    </div>
  );
}

/** A small ball of rose-gold yarn: crossing strands, clipped to the ball, with a soft highlight. */
function YarnBall({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className}>
      <defs>
        <radialGradient id="yarn-ball-fill" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="var(--color-hero-peach)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--thread) 70%, var(--color-hero-plum))" />
        </radialGradient>
        <clipPath id="yarn-ball-clip">
          <circle cx="24" cy="24" r="20" />
        </clipPath>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#yarn-ball-fill)" />
      <g clipPath="url(#yarn-ball-clip)" stroke="color-mix(in srgb, var(--color-hero-plum) 55%, var(--thread))" strokeWidth="1.2">
        <path d="M2 18C14 10 32 10 46 20M2 26C16 18 32 20 46 30M4 35C16 27 32 28 44 40" />
        <path d="M17 2C12 16 14 32 23 46M29 2C25 16 27 32 35 44M40 7C36 18 37 30 42 38" />
      </g>
      <circle cx="24" cy="24" r="20" stroke="var(--color-hero-sand)" strokeOpacity="0.25" />
    </svg>
  );
}

/** Where the flight ends, just above the footer. The extra room is where the saucer comes to hover. */
export function FlightEnd() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-24">
      <span data-flight-end="" className="absolute bottom-0 left-1/2 size-12 -translate-x-1/2">
        <YarnBall className="size-12 drop-shadow-[0_0_14px_color-mix(in_srgb,var(--thread)_60%,transparent)]" />
      </span>
    </div>
  );
}
