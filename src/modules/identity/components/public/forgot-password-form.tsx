'use client';

import { forgotPasswordSchema } from '@nat/contracts/identity/schemas';
import { useState } from 'react';
import { text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { forgotPassword } from '../../services/account.service';
import { BackToSignIn } from './back-to-sign-in';

export function ForgotPasswordForm() {
  const form = useApiForm();
  const [sent, setSent] = useState<string | null>(null);

  return (
    <>
      <form
        {...form.props(async (data) => {
          setSent(null);
          const body = { email: text(data, 'email') };
          form.check(forgotPasswordSchema, body);
          setSent((await forgotPassword(body)).message);
        })}
        onChange={() => setSent(null)}
        className="space-y-4"
      >
        <TextField label="Email" name="email" type="email" autoComplete="email" error={form.errors.email} required />
        <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full disabled:opacity-60`}>
          {form.pending ? 'Sending…' : 'Send reset link'}
        </button>
        <Notice tone="warning">{form.message}</Notice>
        <Notice tone="success">{sent && `${sent} It works once, for 30 minutes.`}</Notice>
      </form>
      <BackToSignIn />
    </>
  );
}
