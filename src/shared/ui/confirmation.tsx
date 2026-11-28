'use client';

import { CircleCheck } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface ConfirmationProps {
  title: string;
  message: string;
  /** Links or buttons that lead on. */
  children: ReactNode;
}

/** Replaces a form after it is sent. Takes focus so the result is announced. */
export function Confirmation({ title, message, children }: ConfirmationProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div className="flex min-h-[calc(100dvh-12rem)] flex-col items-center justify-center gap-3 rounded-3xl border border-border bg-surface px-5 py-14 text-center">
      <CircleCheck aria-hidden="true" className="size-12 text-success" />
      <h1 ref={ref} tabIndex={-1} className="text-3xl font-semibold text-brand sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-md text-text-muted">{message}</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">{children}</div>
    </div>
  );
}
