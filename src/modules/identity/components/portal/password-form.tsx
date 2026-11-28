'use client';

import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';
import { confirmMatches, NewPasswordFields, PASSWORD_MISMATCH } from '../new-password-fields';
import { PasswordField } from '../password-field';

export function PasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <Panel title="Password" description="Changing it signs you out on your other devices.">
      <form
        {...previewSubmit((data, form) => {
          const matches = confirmMatches(data, form);
          setError(matches ? null : PASSWORD_MISMATCH);
          setSaved(matches);
          if (matches) form.reset();
        })}
        className="grid max-w-md gap-4 @4xl:max-w-none @4xl:grid-cols-3 @4xl:items-start"
      >
        <PasswordField label="Current password" name="currentPassword" autoComplete="current-password" />
        <NewPasswordFields error={error} />
        <button type="submit" className={`${buttonClass()} w-full sm:w-auto sm:justify-self-start @4xl:col-span-3`}>
          Change password
        </button>
        <div className="empty:hidden @4xl:col-span-3">
          <Notice tone="success">{saved && 'Preview: your password was not changed.'}</Notice>
        </div>
      </form>
    </Panel>
  );
}
