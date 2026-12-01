'use client';

import { registerSchema } from '@nat/contracts/identity/schemas';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useState } from 'react';
import { raw, text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { register } from '../../services/account.service';
import { confirmMatches, NewPasswordFields, PASSWORD_MISMATCH } from '../new-password-fields';
import { GoogleButton } from './google-button';

const TEXT_LINK = 'inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-brand underline underline-offset-4';

export function RegisterForm({ next = null }: { next?: string | null }) {
  const form = useApiForm({ password: 'newPassword' });
  const [mismatch, setMismatch] = useState<string | null>(null);

  return (
    <>
      <form
        {...form.props(async (data, element) => {
          const matches = confirmMatches(data, element);
          setMismatch(matches ? null : PASSWORD_MISMATCH);
          if (!matches) return;
          const body = {
            name: text(data, 'name'),
            email: text(data, 'email'),
            mobile: text(data, 'mobile'),
            password: raw(data, 'newPassword'),
          };
          form.check(registerSchema, body);
          await register(body);
          window.location.assign(next ?? routes.home());
          return 'leaving';
        })}
        className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 @md:grid-cols-2"
      >
        <TextField label="Full name" name="name" autoComplete="name" maxLength={100} error={form.errors.name} required />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          hint="For password reset and order updates."
          error={form.errors.email}
          required
        />
        <MobileField className="@md:col-span-2" error={form.errors.mobile} />
        <NewPasswordFields label="Password" error={mismatch} passwordError={form.errors.newPassword} />
        {/* Kept on the page while empty, so that a new message is read out. */}
        <div className={form.message ? '@md:col-span-2' : 'sr-only'}>
          <Notice tone="warning">{form.message}</Notice>
        </div>
        <button
          type="submit"
          disabled={form.pending}
          className={`${buttonClass()} w-full disabled:opacity-60 @md:col-span-2`}
        >
          {form.pending ? 'Creating your account…' : 'Create account'}
        </button>
      </form>
      <GoogleButton next={next} />
      <p className="mt-1 flex flex-wrap items-center justify-center gap-x-4 text-sm">
        <Link href={routes.terms()} className={TEXT_LINK}>
          Terms
        </Link>
        <Link href={routes.privacy()} className={TEXT_LINK}>
          Privacy policy
        </Link>
      </p>
    </>
  );
}
