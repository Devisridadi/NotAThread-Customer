'use client';

import { changePasswordSchema } from '@nat/contracts/identity/schemas';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useState } from 'react';
import { raw, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';
import { changePassword } from '../../services/account.service';
import { confirmMatches, NewPasswordFields, PASSWORD_MISMATCH } from '../new-password-fields';
import { PasswordField } from '../password-field';

/** `hasPassword` is false for an account that only signs in with Google. */
export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const form = useApiForm();
  const [mismatch, setMismatch] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!hasPassword) {
    return (
      <Panel title="Password" description="This account signs in with Google.">
        <p className="text-sm">
          To add a password,{' '}
          <Link href={routes.auth.forgotPassword()} className="font-semibold text-brand underline underline-offset-4">
            ask for a reset link
          </Link>{' '}
          at your account email.
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Password" description="Changing it signs you out on your other devices.">
      <form
        {...form.props(async (data, element) => {
          setSaved(false);
          const matches = confirmMatches(data, element);
          setMismatch(matches ? null : PASSWORD_MISMATCH);
          if (!matches) return;
          const body = { currentPassword: raw(data, 'currentPassword'), newPassword: raw(data, 'newPassword') };
          form.check(changePasswordSchema, body);
          await changePassword(body);
          setSaved(true);
          element.reset();
        })}
        className="grid max-w-md gap-4 @4xl:max-w-none @4xl:grid-cols-3 @4xl:items-start"
      >
        <PasswordField
          label="Current password"
          name="currentPassword"
          autoComplete="current-password"
          error={form.errors.currentPassword}
        />
        <NewPasswordFields error={mismatch} passwordError={form.errors.newPassword} />
        <button
          type="submit"
          disabled={form.pending}
          className={`${buttonClass()} w-full disabled:opacity-60 sm:w-auto sm:justify-self-start @4xl:col-span-3`}
        >
          {form.pending ? 'Changing…' : 'Change password'}
        </button>
        <div className={form.message || saved ? '@4xl:col-span-3' : 'sr-only'}>
          <Notice tone="warning">{form.message}</Notice>
          <Notice tone="success">{saved && 'Your password is changed. Other devices are signed out.'}</Notice>
        </div>
      </form>
    </Panel>
  );
}
