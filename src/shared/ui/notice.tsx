import { CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

const TONES = {
  info: { Icon: Info, colour: 'text-info', box: 'bg-surface-muted', role: undefined },
  success: { Icon: CircleCheck, colour: 'text-success', box: 'bg-surface-muted', role: 'status' },
  warning: { Icon: TriangleAlert, colour: 'text-warning', box: 'border border-warning bg-surface', role: 'alert' },
} as const;

/**
 * A short message. For `success` and `warning`, keep the component mounted and change its children,
 * so that screen readers announce the message.
 */
export function Notice({ tone = 'info', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  const { Icon, colour, box, role } = TONES[tone];

  return (
    <div role={role} className="empty:sr-only">
      {children && (
        <p className={`flex items-start gap-3 rounded-2xl px-4 py-3 text-sm ${box}`}>
          <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${colour}`} />
          <span>{children}</span>
        </p>
      )}
    </div>
  );
}
