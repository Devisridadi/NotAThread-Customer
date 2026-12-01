'use client';

import type { User } from '@nat/contracts/entities';
import { profileSchema } from '@nat/contracts/identity/schemas';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';
import { updateProfile } from '../../services/account.service';

export function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const form = useApiForm();
  const [saved, setSaved] = useState(false);

  return (
    <Panel title="Your details" description="Used for your orders and updates.">
      <form
        {...form.props(async (data) => {
          setSaved(false);
          const body = { name: text(data, 'name'), email: text(data, 'email'), mobile: text(data, 'mobile') };
          form.check(profileSchema, body);
          await updateProfile(body);
          setSaved(true);
          router.refresh();
        })}
        onChange={() => setSaved(false)}
        className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-3"
      >
        <TextField
          label="Full name"
          name="name"
          autoComplete="name"
          maxLength={100}
          defaultValue={user.name}
          error={form.errors.name}
          required
        />
        <MobileField defaultValue={user.mobileE164?.replace(/^\+91/, '')} error={form.errors.mobile} />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={user.email}
          error={form.errors.email}
          className="@lg:col-span-2 @4xl:col-span-1"
          required
        />
        <div className="space-y-4 @lg:col-span-2 @4xl:col-span-3">
          <button
            type="submit"
            disabled={form.pending}
            className={`${buttonClass()} w-full disabled:opacity-60 sm:w-auto`}
          >
            {form.pending ? 'Saving…' : 'Save details'}
          </button>
          <Notice tone="warning">{form.message}</Notice>
          <Notice tone="success">{saved && 'Your details are saved.'}</Notice>
        </div>
      </form>
    </Panel>
  );
}
