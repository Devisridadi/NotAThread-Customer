'use client';

import { resetPasswordSchema } from '@nat/contracts/identity/schemas';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ApiError } from '@/shared/lib/api-client';
import { raw, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { resetPassword } from '../../services/account.service';
import { confirmMatches, NewPasswordFields, PASSWORD_MISMATCH } from '../new-password-fields';
import { BackToSignIn } from './back-to-sign-in';

const LINK = 'font-semibold underline underline-offset-4';

/** The token of the emailed link, after `#`. Null until read, empty when the page has none. */
function useResetToken(): string | null {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      const found = new URLSearchParams(window.location.hash.slice(1)).get('token');
      if (!found) return setToken((current) => current ?? '');
      setToken(found);
      // Take it out of the address bar and the browser history.
      window.history.replaceState(window.history.state, '', window.location.pathname);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  return token;
}

export function ResetPasswordForm() {
  const token = useResetToken();
  const form = useApiForm({ password: 'newPassword' });
  const [mismatch, setMismatch] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  /** The server said the link is used or too old. */
  const [dead, setDead] = useState(false);
  const noLink = token === '';

  return (
    <>
      <form
        {...form.props(async (data, element) => {
          const matches = confirmMatches(data, element);
          setMismatch(matches ? null : PASSWORD_MISMATCH);
          if (!matches) return;
          const body = { token: token ?? '', password: raw(data, 'newPassword') };
          form.check(resetPasswordSchema, body);
          try {
            await resetPassword(body);
          } catch (error) {
            setDead(error instanceof ApiError && error.details.some((item) => item.field === 'token'));
            throw error;
          }
          setDone(true);
          element.reset();
        })}
        className="space-y-4"
      >
        <NewPasswordFields error={mismatch} passwordError={form.errors.newPassword} />
        <button
          type="submit"
          disabled={!token || form.pending || done}
          className={`${buttonClass()} w-full disabled:pointer-events-none disabled:opacity-60`}
        >
          {form.pending ? 'Saving…' : 'Set new password'}
        </button>
        <Notice tone="warning">
          {noLink ? (
            <>
              Open this page from the link in your email, or{' '}
              <Link href={routes.auth.forgotPassword()} className={LINK}>
                ask for a new link
              </Link>
              .
            </>
          ) : (
            form.message && (
              <>
                {form.message}{' '}
                {dead && (
                  <Link href={routes.auth.forgotPassword()} className={LINK}>
                    Get a new link
                  </Link>
                )}
              </>
            )
          )}
        </Notice>
        <Notice tone="success">
          {done && (
            <>
              Your password is changed.{' '}
              <Link href={routes.auth.login()} className={LINK}>
                Sign in with the new one
              </Link>
              .
            </>
          )}
        </Notice>
      </form>
      <BackToSignIn />
    </>
  );
}
