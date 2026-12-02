import type { ReactNode } from 'react';

export interface PolicySection {
  title: string;
  points: string[];
}

interface PolicyPageProps {
  title: string;
  /** The day the text last changed, written out. */
  updated: string;
  intro: string;
  sections: PolicySection[];
  children?: ReactNode;
}

export function PolicyPage({ title, updated, intro, sections, children }: PolicyPageProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <h1 className="text-4xl font-semibold text-brand">{title}</h1>
      <p className="mt-3 text-sm text-text-muted">Last updated: {updated}</p>
      <p className="mt-5 leading-relaxed">{intro}</p>
      {sections.map((section, index) => (
        <section key={section.title} aria-labelledby={`policy-${index}`} className="mt-9">
          <h2 id={`policy-${index}`} className="text-2xl font-semibold text-brand">
            {section.title}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}
      {children}
    </div>
  );
}
