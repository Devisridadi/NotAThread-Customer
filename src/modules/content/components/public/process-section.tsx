import type { ProcessPath, SectionHeading as Heading } from '@nat/contracts/content/landing';
import { BrandStar } from '@/shared/ui/brand-star';
import { Reveal } from '@/shared/ui/reveal';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

/** Alternating looks: an open peach path, then a lavender one on a clear plum panel. */
const LOOKS = [
  { panel: '', title: 'text-hero-peach', line: 'bg-hero-peach/60', star: 'text-hero-peach' },
  { panel: 'rounded-lg border border-hero-lavender/30 bg-hero-plum/60 px-5 py-9 sm:px-8 sm:py-12', title: 'text-hero-lavender', line: 'bg-hero-lavender/60', star: 'text-hero-sand' },
];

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
                          <span
                            aria-hidden="true"
                            className={`absolute bottom-0 left-3 top-7 w-px sm:hidden lg:-right-6 lg:bottom-auto lg:left-8 lg:top-3 lg:block lg:h-px lg:w-auto ${look.line}`}
                          />
                        )}
                        <BrandStar className={`absolute left-0 top-0 h-6 w-6 ${look.star}`} />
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
