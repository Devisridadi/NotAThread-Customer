'use client';

import type { CustomiseStep, LinkContent } from '@nat/contracts/content/landing';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { BrandStar } from '@/shared/ui/brand-star';
import { BUTTON_SAND, SERIF, TEXT_LINK } from '@/shared/ui/theme';

const THREAD = 'M0 30C300-6 900 66 1200 30';

/* The thread between the stars: a dim strand, and a lit copy shown up to the chosen step. */
function Strand({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full overflow-visible">
      <path d={THREAD} stroke="var(--thread)" strokeWidth={lit ? 7 : 0} strokeOpacity="0.14" vectorEffect="non-scaling-stroke" />
      <path d={THREAD} stroke="var(--thread)" strokeWidth="2" strokeOpacity={lit ? 0.95 : 0.3} vectorEffect="non-scaling-stroke" />
      {lit && (
        <path d={THREAD} stroke="var(--color-hero-sand)" strokeOpacity="0.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

type StepState = 'done' | 'current' | 'next';

const STAR: Record<StepState, string> = {
  done: 'text-hero-peach/75',
  current: 'text-hero-peach drop-shadow-[0_0_10px_var(--color-hero-peach)]',
  next: 'text-hero-lavender/30 group-hover:text-hero-lavender/60',
};

const CORE: Record<StepState, string> = {
  done: 'border-hero-peach bg-hero-plum text-hero-sand',
  current: 'border-hero-peach bg-hero-peach text-hero-black shadow-[0_0_30px_color-mix(in_srgb,var(--color-hero-peach)_70%,transparent)]',
  next: 'border-hero-peach/50 bg-hero-black text-hero-sand group-hover:bg-hero-plum',
};

interface CustomiseStepperProps {
  steps: CustomiseStep[];
  cta: LinkContent;
  /** Example pictures beside the panel, rendered on the server. */
  examples: ReactNode;
}

/**
 * The steps as stars on the thread, and the panel that explains the chosen step. Stars up to the
 * chosen one are lit, and so is the thread between them.
 */
export function CustomiseStepper({ steps, cta, examples }: CustomiseStepperProps) {
  const [active, setActive] = useState(0);
  const stateOf = (index: number): StepState => (index < active ? 'done' : index === active ? 'current' : 'next');
  // The thread runs between the middles of the first and last columns.
  const edge = 50 / Math.max(1, steps.length);
  const litTo = steps.length > 1 ? (active / (steps.length - 1)) * 100 : 100;

  return (
    <>
      <div className="relative mt-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 hidden h-14 lg:block"
          style={{ left: `${edge}%`, right: `${edge}%` }}
        >
          <Strand lit={false} />
          <div
            className="absolute inset-0 transition-[clip-path] duration-700 ease-standard"
            style={{ clipPath: `inset(-20px ${100 - litTo}% -20px 0)` }}
          >
            <Strand lit />
          </div>
        </div>
        <ol className="relative flex flex-wrap justify-center gap-x-3 gap-y-5 lg:grid lg:auto-cols-fr lg:grid-flow-col">
          {steps.map((step, index) => (
            <li key={step.label} className="flex justify-center max-lg:w-24 sm:max-lg:w-32">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={index === active ? 'step' : undefined}
                className="group flex min-h-11 flex-col items-center gap-3 text-center text-sm leading-snug"
              >
                <span aria-hidden="true" className="relative flex size-14 items-center justify-center">
                  <BrandStar className={`absolute -inset-3 size-20 transition-[color,filter] duration-500 ${STAR[stateOf(index)]}`} />
                  <span
                    className={`relative flex size-10 items-center justify-center rounded-full border ${SERIF} text-xl transition-colors duration-500 ${CORE[stateOf(index)]}`}
                  >
                    {index + 1}
                  </span>
                </span>
                {step.label}
                {index < active && <span className="sr-only"> (completed)</span>}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[6fr_5fr]">
        <div className="flex min-w-0 flex-col justify-between gap-10 rounded-lg border border-hero-lavender/45 bg-hero-black/75 p-6 sm:p-10">
          <div aria-live="polite">
            {steps.map((step, index) => (
              <div key={step.label} hidden={index !== active} className="space-y-6">
                <h3 className={`${SERIF} text-4xl`}>{step.title}</h3>
                <p className="max-w-lg leading-relaxed text-hero-sand/80">{step.body}</p>
                <ul className="flex flex-wrap gap-3">
                  {step.examples.map((example) => (
                    <li key={example} className="rounded-full border border-hero-sand/35 px-5 py-2.5 text-sm">
                      {example}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-5">
            <Link href={cta.href} className={`${BUTTON_SAND} shadow-[0_0_34px_color-mix(in_srgb,var(--color-hero-peach)_45%,transparent)]`}>
              {cta.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <button type="button" onClick={() => setActive((value) => (value + 1) % steps.length)} className={TEXT_LINK}>
              {active === steps.length - 1 ? 'Back to the first step' : 'Next step'}
            </button>
          </div>
        </div>
        {examples}
      </div>
    </>
  );
}
