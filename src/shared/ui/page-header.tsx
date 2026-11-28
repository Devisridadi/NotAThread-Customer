import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

/** The heading of a customer page. */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col items-start gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-4xl font-semibold text-brand">{title}</h1>
        {description && <p className="mt-2 max-w-xl text-text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
