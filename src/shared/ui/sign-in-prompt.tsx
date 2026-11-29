'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useId, useRef, type ReactNode } from 'react';
import { buttonClass } from './button-link';

interface SignInPromptProps {
  /** What the button shows. */
  children: ReactNode;
  /** Classes of the button. */
  className: string;
  /** Names a button that shows only an icon. */
  label?: string;
  title: string;
  description: string;
  /** The page to open after signing in. */
  next: string;
}

/** A button for something that needs an account: it explains why and offers to sign in. */
export function SignInPrompt({ children, className, label, title, description, next }: SignInPromptProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button type="button" aria-label={label} aria-haspopup="dialog" className={className} onClick={() => ref.current?.showModal()}>
        {children}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border border-border bg-surface p-6 text-left text-text backdrop:bg-night/60"
      >
        <h2 id={titleId} className="text-3xl font-semibold text-brand">
          {title}
        </h2>
        <p className="mt-2 text-sm text-text-muted">{description}</p>
        <div className="mt-6 flex flex-col gap-3">
          <Link href={routes.auth.loginThen(next)} className={buttonClass()}>
            Sign in
          </Link>
          <Link href={routes.auth.register()} className={buttonClass('outline')}>
            Create an account
          </Link>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="min-h-11 rounded-full text-sm font-semibold text-brand underline underline-offset-4"
          >
            Keep browsing
          </button>
        </div>
      </dialog>
    </>
  );
}
