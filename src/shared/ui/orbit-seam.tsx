import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';

interface OrbitSeamProps {
  /** Which side the orbit leans to. Alternate it down the page. */
  side: 'left' | 'right';
  /** Cut-outs from the hero artwork that drift by the orbit: a large one, then a small one. */
  bodies?: FileRef[];
}

/**
 * Where two sections meet: one of the hero's peach orbit lines, with a glint on it and a few of its
 * rocks. It takes no room in the page and never moves.
 */
export function OrbitSeam({ side, bodies = [] }: OrbitSeamProps) {
  const [large, small] = bodies;

  return (
    <div aria-hidden="true" className="pointer-events-none relative -z-[5] h-0">
      <div className={`absolute inset-x-0 -top-32 h-64 overflow-clip ${side === 'right' ? '-scale-x-100' : ''}`}>
        <svg viewBox="0 0 1440 256" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full text-hero-peach">
          {/* The wide faint stroke is the glow; a filter would be redrawn while scrolling. */}
          <path d="M-20 214C260 96 760 62 1460 118" stroke="currentColor" strokeWidth="6" strokeOpacity="0.07" vectorEffect="non-scaling-stroke" />
          <path d="M-20 214C260 96 760 62 1460 118" stroke="currentColor" strokeOpacity="0.4" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* The glint sits on the line, at a point worked out from the curve above. */}
        <span className="absolute left-[27%] top-[45.7%] size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--color-hero-sand)_0_8%,color-mix(in_srgb,var(--color-hero-peach)_55%,transparent)_18%,transparent_68%)]" />
        {large && (
          <Image
            src={large.url}
            alt=""
            width={large.width ?? 124}
            height={large.height ?? 124}
            unoptimized
            className="absolute left-[3%] top-[34%] h-auto w-9 sm:w-14"
          />
        )}
        {small && (
          <Image
            src={small.url}
            alt=""
            width={small.width ?? 74}
            height={small.height ?? 74}
            unoptimized
            className="absolute left-[91%] top-[20%] h-auto w-6 sm:w-9"
          />
        )}
      </div>
    </div>
  );
}
