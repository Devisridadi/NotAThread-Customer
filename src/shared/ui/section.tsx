import type { ReactNode } from 'react';
import { Container } from './container';

interface SectionProps {
  id: string;
  eyebrow: string;
  title: string;
  action?: ReactNode;
  muted?: boolean;
  children: ReactNode;
}

export function Section({ id, eyebrow, title, action, muted = false, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-16 sm:py-24 ${muted ? 'bg-surface-muted' : ''}`}>
      <Container>
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">{eyebrow}</p>
            <h2 id={`${id}-title`} className="mt-2 text-4xl font-semibold text-brand sm:text-5xl">
              {title}
            </h2>
          </div>
          {action}
        </div>
        {children}
      </Container>
    </section>
  );
}
