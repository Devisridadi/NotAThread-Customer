import type { ProcessPath, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { CSSProperties } from 'react';
import { BrandStar } from '@/shared/ui/brand-star';
import { Reveal } from '@/shared/ui/reveal';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

/** Alternating looks: an open peach path, then a lavender one on a clear plum panel. */
const LOOKS = [
  { panel: '', title: 'text-hero-peach', line: 'bg-hero-peach/60', stroke: 'var(--color-hero-peach)', star: 'text-hero-peach' },
  { panel: 'rounded-lg border border-hero-lavender/30 bg-hero-plum/60 px-5 py-9 sm:px-8 sm:py-12', title: 'text-hero-lavender', line: 'bg-hero-lavender/60', stroke: 'var(--color-hero-lavender)', star: 'text-hero-sand' },
];

/*
 * On wide screens each path is a constellation: the stars sit at different heights and fine lines
 * join them. Only the stars move; the text stays in one row.
 * Heights in pixels, repeated for longer paths.
 */
const LIFT = [0, -12, 6, -6, 10, -9];
const lift = (index: number) => LIFT[index % LIFT.length]!;
/** The joining line's box starts this far above the row, so a lifted star still fits inside it. */
const ABOVE = 20;
/** A star is 24px square at the top of its item, so its middle is 12px down. */
const MIDDLE = 12;

function Joint({ from, to, stroke }: { from: number; to: number; stroke: string }) {
  const y1 = ABOVE + MIDDLE + lift(from);
  const y2 = ABOVE + MIDDLE + lift(to);
  return (
    // From this star's middle to the next one: the next item starts one gap (1.5rem) further on.
    <svg
      aria-hidden="true"
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute left-3 top-[-20px] hidden h-[60px] w-[calc(100%+1.5rem)] overflow-visible lg:block"
    >
      <line x1="10" y1={y1 + (y2 - y1) * 0.1} x2="90" y2={y2 - (y2 - y1) * 0.1} stroke={stroke} strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ProcessSection({ paths, heading }: { paths: ProcessPath[]; heading: Heading }) {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className={SECTION_SPACE}>
      <div className={SHELL}>
        <SectionHeading id="how-it-works-title" heading={heading} centred />
        <div className="mt-14 space-y-10">
          {paths.map((path, pathIndex) => {
            const look = LOOKS[pathIndex % LOOKS.length]!;
            return (
              <Reveal key={path.title}>
                <div className={look.panel}>
                  <h3 className={`${SERIF} text-3xl ${look.title}`}>{path.title}</h3>
                  <ol className="mt-7 grid gap-x-6 sm:grid-cols-2 sm:gap-y-8 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
                    {path.steps.map((step, index) => (
                      // On phones the path runs down the left; on wide screens it runs across.
                      <li key={step.title} className="relative pb-8 pl-10 last:pb-0 sm:pb-0 sm:pl-0 sm:pt-10">
                        {index < path.steps.length - 1 && (
                          <>
                            <span aria-hidden="true" className={`absolute bottom-0 left-3 top-7 w-px sm:hidden ${look.line}`} />
                            <Joint from={index} to={index + 1} stroke={look.stroke} />
                          </>
                        )}
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-0 h-6 w-6 lg:translate-y-[var(--lift)]"
                          style={{ '--lift': `${lift(index)}px` } as CSSProperties}
                        >
                          <BrandStar className={`h-6 w-6 drop-shadow-[0_0_6px_currentColor] ${look.star}`} />
                        </span>
                        <p className="font-semibold">
                          {index + 1}. {step.title}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-hero-sand/90">{step.body}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
