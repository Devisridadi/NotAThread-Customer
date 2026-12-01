'use client';

import { apiPaths } from '@nat/contracts/auth';
import { routes } from '@nat/contracts/routes';
import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { ApiError, apiRequest } from '@/shared/lib/api-client';

/** Ends the session, then loads the sign-in page afresh so no private page stays in memory. */
export function SignOutButton({ className }: { className: string }) {
  const [state, setState] = useState<'ready' | 'leaving' | 'failed'>('ready');

  async function signOut() {
    setState('leaving');
    try {
      await apiRequest(apiPaths.auth.logout, { method: 'POST' });
    } catch (error) {
      // Already signed out is as good as signed out.
      if (!(error instanceof ApiError && error.status === 401)) return setState('failed');
    }
    window.location.assign(routes.auth.login());
  }

  return (
    <>
      <button type="button" onClick={signOut} disabled={state === 'leaving'} className={className}>
        <LogOut aria-hidden="true" className="size-4" />
        {state === 'leaving' ? 'Signing out…' : 'Sign out'}
      </button>
      <span role="alert" className="block px-4 text-xs font-semibold text-danger empty:hidden">
        {state === 'failed' && 'Could not sign out. Try again.'}
      </span>
    </>
  );
}
