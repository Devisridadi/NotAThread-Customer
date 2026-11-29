import type { ReactNode } from 'react';

interface PageStubProps {
  title: string;
  description: string;
  plan: string;
  /** Anything that must show on the page before its screen is built. */
  children?: ReactNode;
}

/** Placeholder for a route whose screen has not been built yet. */
export function PageStub({ title, description, plan, children }: PageStubProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <p className="inline-block rounded-full bg-surface-muted px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
        {plan}
      </p>
      <h1 className="mt-4 text-4xl font-semibold text-brand">{title}</h1>
      <p className="mt-3 text-text-muted">{description}</p>
      {children}
    </div>
  );
}
