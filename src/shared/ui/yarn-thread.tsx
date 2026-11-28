import type { ReactNode } from 'react';
import { Rocket, SeamRocket } from './thread-rocket';

/*
 * One rose-gold thread travelling down the landing page. A run follows a section down its side
 * margin; a seam crosses the empty gap between two sections to the other margin. Both keep to
 * space with no text or buttons in it. Below `lg` the margins are too narrow, so the runs are
 * hidden and the seams leave the screen at its edges.
 *
 * It draws itself as the page scrolls with CSS scroll-driven animation (globals.css), which runs
 * off the main thread. Browsers without it, and reduced motion, show it fully drawn.
 * `--thread-x` (set on the landing frame) is how far the thread runs from the page edge.
 */

export type ThreadSide = 'left' | 'right';

/** A section, with the thread running down one side of it. */
export function ThreadRun({ side, children }: { side: ThreadSide; children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <span
        aria-hidden="true"
        data-thread-run=""
        className={`pointer-events-none absolute bottom-12 top-12 -z-[5] hidden w-[3px] lg:block ${
          side === 'left' ? 'left-[calc(var(--thread-x)-1.5px)]' : 'right-[calc(var(--thread-x)-1.5px)]'
        }`}
      >
        <span data-thread-line="" className="absolute inset-0 rounded-full" />
        {/* Its bottom edge follows the tip of the line, carrying the rocket down with it. */}
        <span data-thread-rocket="" className="absolute inset-0">
          <Rocket className="absolute left-1/2 top-[calc(100%-10px)] -translate-x-1/2" />
        </span>
      </span>
    </div>
  );
}

/* Paths in a 1000 x 100 box that is stretched to the page width: each leaves and arrives upright. */
const ACROSS = 'M0 0C0 40 160 50 500 50S1000 60 1000 100';
const FROM_CENTRE = 'M500 0C500 36 0 12 0 48';
const TO_BALL = 'M1000 0C1000 50 640 60 512 86';

function Strands({ d }: { d: string }) {
  return (
    <>
      {/* The wide faint stroke is the glow; a filter would be redrawn while scrolling. */}
      <path d={d} stroke="var(--thread)" strokeWidth="7" strokeOpacity="0.12" vectorEffect="non-scaling-stroke" />
      <path d={d} stroke="var(--thread)" strokeWidth="2.2" strokeOpacity="0.9" vectorEffect="non-scaling-stroke" />
      {/* A lighter broken strand on top reads as twisted yarn. */}
      <path
        d={d}
        stroke="var(--color-hero-sand)"
        strokeWidth="1"
        strokeOpacity="0.45"
        strokeDasharray="5 4"
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

/**
 * Where two sections meet. It takes no room in the page. `from` is the margin the thread comes
 * down, and it crosses to the other one; from the centre (under the hero) it always leads left.
 */
export function ThreadSeam({ from }: { from: ThreadSide | 'centre' }) {
  const start = from === 'centre';
  const mirrored = from === 'right';
  // The first seam starts at the foot of the hero, so it only reaches down into the gap.
  const box = start ? 'top-0 h-12' : '-top-12 h-24';

  return (
    <div aria-hidden="true" className="pointer-events-none relative -z-[5] h-0">
      <div
        // Drawn from where its curve starts: from the middle, the right when mirrored, else the left.
        data-thread-seam={start ? 'centre' : mirrored ? 'back' : 'on'}
        className={`absolute left-[var(--thread-x)] right-[var(--thread-x)] ${box}`}
      >
        <svg
          viewBox={start ? '0 0 1000 48' : '0 0 1000 100'}
          preserveAspectRatio="none"
          fill="none"
          className={`absolute inset-0 size-full overflow-visible ${mirrored ? '-scale-x-100' : ''}`}
        >
          <Strands d={start ? FROM_CENTRE : ACROSS} />
        </svg>
      </div>
      {/* Outside the line's sweeping clip, so the rocket is never cut in half. */}
      <SeamRocket
        d={start ? FROM_CENTRE : ACROSS}
        viewHeight={start ? 48 : 100}
        mirrored={mirrored}
        className={`absolute left-[var(--thread-x)] right-[var(--thread-x)] ${box}`}
      />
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

/**
 * Where the thread ends: from the last run it curls to the middle and into a ball of yarn just
 * above the footer. It takes a little room, so the ball never sits on the footer's text.
 */
export function ThreadEnd({ from }: { from: ThreadSide }) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-24">
      <div
        // Drawn from the side the last run came down, as far as the ball in the middle.
        data-thread-seam={from === 'left' ? 'ball-left' : 'ball-right'}
        className="absolute -top-12 bottom-8 left-[var(--thread-x)] right-[var(--thread-x)]"
      >
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          fill="none"
          className={`absolute inset-0 size-full overflow-visible ${from === 'left' ? '-scale-x-100' : ''}`}
        >
          <Strands d={TO_BALL} />
        </svg>
      </div>
      <SeamRocket
        d={TO_BALL}
        viewHeight={100}
        mirrored={from === 'left'}
        className="absolute -top-12 bottom-8 left-[var(--thread-x)] right-[var(--thread-x)]"
      />
      <YarnBall className="absolute bottom-0 left-1/2 size-12 -translate-x-1/2 drop-shadow-[0_0_14px_color-mix(in_srgb,var(--thread)_60%,transparent)]" />
    </div>
  );
}
