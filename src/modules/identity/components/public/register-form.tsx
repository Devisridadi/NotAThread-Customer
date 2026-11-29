'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { confirmMatches, NewPasswordFields, PASSWORD_MISMATCH } from '../new-password-fields';
import { GoogleButton } from './google-button';

const TEXT_LINK = 'inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-brand underline underline-offset-4';

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <form
        {...previewSubmit((data, form) => {
          const matches = confirmMatches(data, form);
          setError(matches ? null : PASSWORD_MISMATCH);
          if (matches) router.push(routes.home());
        })}
        className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 @md:grid-cols-2"
      >
        <TextField label="Full name" name="name" autoComplete="name" required />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          hint="For password reset and order updates."
          required
        />
        <MobileField className="@md:col-span-2" />
        <NewPasswordFields label="Password" error={error} />
        <button type="submit" className={`${buttonClass()} w-full @md:col-span-2`}>
          Create account
        </button>
      </form>
      <GoogleButton />
      <p className="mt-1 flex flex-wrap items-center justify-center gap-x-4 text-sm">
        <Link href={routes.terms()} className={TEXT_LINK}>
          Terms
        </Link>
        <Link href={routes.privacy()} className={TEXT_LINK}>
          Privacy policy
        </Link>
      </p>
      <div className="mt-1">
        <Notice>Preview: no account is created. Submitting opens the customer home and sends nothing.</Notice>
      </div>
    </>
  );
}
