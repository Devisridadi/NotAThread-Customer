'use client';

import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { getProviders, googleStartUrl } from '../../services/account.service';

const PROBLEMS = {
  ready: null,
  checking: null,
  off: 'Google sign-in is not available yet. Use your mobile number and password.',
  unreachable: 'Google sign-in cannot be reached right now. Please try again in a moment.',
} as const;

/**
 * "or" divider and the Google option. It asks the server first, so that without Google keys, or without
 * a server, the visitor reads a message instead of reaching an error page.
 */
export function GoogleButton({ next = null }: { next?: string | null }) {
  const [state, setState] = useState<'ready' | 'checking' | 'off' | 'unreachable'>('ready');

  async function start() {
    setState('checking');
    try {
      if (!(await getProviders()).google) return setState('off');
    } catch {
      return setState('unreachable');
    }
    window.location.assign(googleStartUrl(next));
  }

  return (
    <>
      <div className="my-3 flex items-center gap-4 text-sm text-text-muted">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
      <button
        type="button"
        onClick={start}
        disabled={state === 'checking'}
        className={`${buttonClass('outline')} w-full disabled:opacity-60`}
      >
        <span aria-hidden="true" className="font-display text-xl font-bold leading-none">
          G
        </span>
        Continue with Google
      </button>
      <div className={PROBLEMS[state] ? 'mt-3' : undefined}>
        <Notice tone="warning">{PROBLEMS[state]}</Notice>
      </div>
    </>
  );
}
