import type { ReactNode } from 'react';
import { Notice } from './notice';

export interface PolicySection {
  title: string;
  points: string[];
  /** Points the business has not decided yet. Shown with a "To be confirmed" tag. */
  undecided?: string[];
}

interface PolicyPageProps {
  title: string;
  sections: PolicySection[];
  children?: ReactNode;
}

/** A policy in draft: it says plainly that it is not approved yet. */
export function PolicyPage({ title, sections, children }: PolicyPageProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <h1 className="text-4xl font-semibold text-brand">{title}</h1>
      <div className="mt-5">
        <Notice tone="warning">
          Draft for review. This text is not approved yet and is not a final agreement. It will be updated before the shop
          opens.
        </Notice>
      </div>
      {sections.map((section, index) => (
        <section key={section.title} aria-labelledby={`policy-${index}`} className="mt-9">
          <h2 id={`policy-${index}`} className="text-2xl font-semibold text-brand">
            {section.title}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
            {section.undecided?.map((point) => (
              <li key={point} className="text-text-muted">
                <span className="mr-2 inline-block rounded-full border border-warning px-2.5 py-0.5 text-xs font-semibold text-warning">
                  To be confirmed
                </span>
                {point}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {children}
    </div>
  );
}
