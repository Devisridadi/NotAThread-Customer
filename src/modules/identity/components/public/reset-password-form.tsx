'use client';

import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { confirmMatches, NewPasswordFields, PASSWORD_MISMATCH } from '../new-password-fields';
import { BackToSignIn } from './back-to-sign-in';

export function ResetPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <>
      <form
        {...previewSubmit((data, form) => {
          const matches = confirmMatches(data, form);
          setError(matches ? null : PASSWORD_MISMATCH);
          setDone(matches);
          if (matches) form.reset();
        })}
        className="space-y-4"
      >
        <NewPasswordFields error={error} />
        <button type="submit" className={`${buttonClass()} w-full`}>
          Set new password
        </button>
        <Notice tone="success">{done && 'Preview: the screen works, but no password was changed.'}</Notice>
      </form>
      <BackToSignIn />
    </>
  );
}
