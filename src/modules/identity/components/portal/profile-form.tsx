'use client';

import type { User } from '@nat/contracts/entities';
import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';

export function ProfileForm({ user }: { user: User }) {
  const [saved, setSaved] = useState(false);

  return (
    <Panel title="Your details" description="Used for your orders and updates.">
      <form {...previewSubmit(() => setSaved(true))} onChange={() => setSaved(false)} className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
        <TextField label="Full name" name="name" autoComplete="name" defaultValue={user.name} required />
        <MobileField defaultValue={user.mobileE164?.replace(/^\+91/, '')} />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={user.email}
          className="@lg:col-span-2 @4xl:col-span-1"
          required
        />
        <div className="space-y-4 @lg:col-span-2 @4xl:col-span-3">
          <button type="submit" className={`${buttonClass()} w-full sm:w-auto`}>
            Save details
          </button>
          <Notice tone="success">{saved && 'Preview: your changes are not saved yet.'}</Notice>
        </div>
      </form>
    </Panel>
  );
}
