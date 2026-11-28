import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

/** Shown when a list has nothing in it. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-[min(60dvh,40rem)] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-surface px-5 py-14 text-center">
      <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-surface-muted text-brand">
        {icon}
      </span>
      <h2 className="text-2xl font-semibold text-brand">{title}</h2>
      <p className="max-w-sm text-sm text-text-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
