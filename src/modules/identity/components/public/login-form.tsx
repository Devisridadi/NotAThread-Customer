'use client';

import { loginSchema } from '@nat/contracts/identity/schemas';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { raw, text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { login } from '../../services/account.service';
import { PasswordField } from '../password-field';
import { GoogleButton } from './google-button';

const TEXT_LINK = 'inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4';

interface LoginFormProps {
  /** The page that asked the visitor to sign in. Already checked to be on this site. */
  next?: string | null;
  /** Why the visitor was brought back here, if something went wrong. */
  problem?: string | null;
}

export function LoginForm({ next = null, problem = null }: LoginFormProps) {
  const form = useApiForm();

  return (
    <>
      {next && !problem && (
        <p className="mb-4 rounded-2xl bg-surface-muted px-4 py-3 text-sm font-semibold">Sign in to continue.</p>
      )}
      {problem && (
        <div className="mb-4">
          <Notice tone="warning">{problem}</Notice>
        </div>
      )}
      <form
        {...form.props(async (data) => {
          const body = { mobile: text(data, 'mobile'), password: raw(data, 'password') };
          form.check(loginSchema, body);
          await login(body);
          // A full page load, so that nothing from before signing in is reused.
          window.location.assign(next ?? routes.home());
          return 'leaving';
        })}
        className="space-y-4"
      >
        <MobileField error={form.errors.mobile} />
        <div>
          <PasswordField label="Password" name="password" autoComplete="current-password" error={form.errors.password} />
          <div className="flex justify-end text-sm">
            <Link href={routes.auth.forgotPassword()} className={TEXT_LINK}>
              Forgot password?
            </Link>
          </div>
        </div>
        <Notice tone="warning">{form.message}</Notice>
        <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full disabled:opacity-60`}>
          {form.pending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <GoogleButton next={next} />
    </>
  );
}
