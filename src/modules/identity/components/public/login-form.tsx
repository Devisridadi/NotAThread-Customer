'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { PasswordField } from '../password-field';
import { GoogleButton } from './google-button';

const TEXT_LINK = 'inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4';

/** `next` is the page that asked the visitor to sign in. */
export function LoginForm({ next = null }: { next?: string | null }) {
  const router = useRouter();

  return (
    <>
      {next && (
        <p className="mb-4 rounded-2xl bg-surface-muted px-4 py-3 text-sm font-semibold">Sign in to continue.</p>
      )}
      <form {...previewSubmit(() => router.push(next ?? routes.home()))} className="space-y-4">
        <MobileField />
        <div>
          <PasswordField label="Password" name="password" autoComplete="current-password" />
          <div className="flex justify-end text-sm">
            <Link href={routes.auth.forgotPassword()} className={TEXT_LINK}>
              Forgot password?
            </Link>
          </div>
        </div>
        <button type="submit" className={`${buttonClass()} w-full`}>
          Sign in
        </button>
      </form>
      <GoogleButton />
      <div className="mt-3">
        <Notice>Preview: accounts are not connected yet. Signing in opens the customer home and sends nothing.</Notice>
      </div>
    </>
  );
}
