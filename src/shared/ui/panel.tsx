import { useId, type ReactNode } from 'react';

interface PanelProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** A titled card that groups one part of a page. */
export function Panel({ title, description, children }: PanelProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
      <h2 id={titleId} className="text-2xl font-semibold text-brand">
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
