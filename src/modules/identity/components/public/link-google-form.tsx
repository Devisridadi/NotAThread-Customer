'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { PasswordField } from '../password-field';
import { BackToSignIn } from './back-to-sign-in';

/** Shown when a Google sign-in uses the email of an existing account (ARCHITECTURE.md D11). */
export function LinkGoogleForm() {
  const router = useRouter();

  return (
    <>
      <form {...previewSubmit(() => router.push(routes.home()))} className="space-y-4">
        <PasswordField label="Password" name="password" autoComplete="current-password" />
        <button type="submit" className={`${buttonClass()} w-full`}>
          Link Google and sign in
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
      <div className="mt-3">
        <Notice>Preview: no account is linked. Submitting opens the customer home and sends nothing.</Notice>
      </div>
    </>
  );
}
