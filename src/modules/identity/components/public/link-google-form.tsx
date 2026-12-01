'use client';

import { linkGoogleSchema } from '@nat/contracts/identity/schemas';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { raw, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { linkGoogle } from '../../services/account.service';
import { PasswordField } from '../password-field';
import { BackToSignIn } from './back-to-sign-in';

/** Shown when a Google sign-in uses the email of an existing account (ARCHITECTURE.md D11). */
export function LinkGoogleForm({ next = null }: { next?: string | null }) {
  const form = useApiForm();

  return (
    <>
      <form
        {...form.props(async (data) => {
          const body = { password: raw(data, 'password') };
          form.check(linkGoogleSchema, body);
          await linkGoogle(body.password);
          window.location.assign(next ?? routes.home());
          return 'leaving';
        })}
        className="space-y-4"
      >
        <PasswordField label="Password" name="password" autoComplete="current-password" error={form.errors.password} />
        <Notice tone="warning">{form.message}</Notice>
        <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full disabled:opacity-60`}>
          {form.pending ? 'Linking…' : 'Link Google and sign in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link
          href={routes.auth.forgotPassword()}
          className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
        >
          Forgot password?
        </Link>
      </p>
      <BackToSignIn />
    </>
  );
}
