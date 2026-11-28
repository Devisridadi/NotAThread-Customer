import { CircleCheck, Info } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * A short message. For `success`, keep the component mounted and change its children,
 * so that screen readers announce the message.
 */
export function Notice({ tone = 'info', children }: { tone?: 'info' | 'success'; children: ReactNode }) {
  const Icon = tone === 'success' ? CircleCheck : Info;

  return (
    <div role={tone === 'success' ? 'status' : undefined} className="empty:sr-only">
      {children && (
        <p className="flex items-start gap-3 rounded-2xl bg-surface-muted px-4 py-3 text-sm">
          <Icon
            aria-hidden="true"
            className={`mt-0.5 size-4 shrink-0 ${tone === 'success' ? 'text-success' : 'text-info'}`}
          />
          <span>{children}</span>
        </p>
      )}
    </div>
  );
}
