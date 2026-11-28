'use client';

import type { CustomiseStep, LinkContent } from '@nat/contracts/content/landing';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { BUTTON_SAND, SERIF, TEXT_LINK } from '@/shared/ui/theme';

interface CustomiseStepperProps {
  steps: CustomiseStep[];
  cta: LinkContent;
  /** Example pictures beside the panel, rendered on the server. */
  examples: ReactNode;
}

/** The step markers on their glowing path, and the panel that explains the chosen step. */
export function CustomiseStepper({ steps, cta, examples }: CustomiseStepperProps) {
  const [active, setActive] = useState(0);

  return (
    <>
      <div className="relative mt-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-[8%] top-0 hidden h-14 w-[84%] text-hero-peach lg:block"
        >
          <path d="M0 30C300-6 900 66 1200 30" fill="none" stroke="currentColor" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="relative flex flex-wrap justify-center gap-x-3 gap-y-5 lg:grid lg:auto-cols-fr lg:grid-flow-col">
          {steps.map((step, index) => (
            <li key={step.label} className="flex justify-center max-lg:w-24 sm:max-lg:w-32">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={index === active ? 'step' : undefined}
                className="group flex min-h-11 flex-col items-center gap-3 text-center text-sm leading-snug"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-14 items-center justify-center rounded-full border border-hero-peach ${SERIF} text-2xl transition-colors ${
                    index === active
                      ? 'bg-hero-peach text-hero-black shadow-[0_0_30px_color-mix(in_srgb,var(--color-hero-peach)_70%,transparent)]'
                      : 'bg-hero-black group-hover:bg-hero-plum'
                  }`}
                >
                  {index + 1}
                </span>
                {step.label}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[6fr_5fr]">
        <div className="flex min-w-0 flex-col justify-between gap-10 rounded-lg border border-hero-lavender/45 bg-hero-black/90 p-6 sm:p-10">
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
