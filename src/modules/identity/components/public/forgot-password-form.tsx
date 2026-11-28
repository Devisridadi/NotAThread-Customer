'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { BackToSignIn } from './back-to-sign-in';

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);

  return (
    <>
      <form {...previewSubmit(() => setSent(true))} className="space-y-4">
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <button type="submit" className={`${buttonClass()} w-full`}>
          Send reset link
        </button>
        <Notice tone="success">
          {sent && (
            <>
              If an account uses that email, a reset link will be sent to it. (Preview: no email is sent.){' '}
              <Link href={routes.auth.resetPassword()} className="font-semibold underline underline-offset-4">
                See the reset screen
              </Link>
            </>
          )}
        </Notice>
      </form>
      <BackToSignIn />
    </>
  );
}
