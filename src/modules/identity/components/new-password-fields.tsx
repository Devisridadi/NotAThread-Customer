'use client';

import { PASSWORD_MIN_LENGTH, PasswordField } from './password-field';

export const PASSWORD_MISMATCH = 'The two passwords do not match.';

/** True when both new-password inputs agree. Focuses the second one when they do not. */
export function confirmMatches(data: FormData, form: HTMLFormElement): boolean {
  const matches = data.get('newPassword') === data.get('confirmPassword');
  if (!matches) form.querySelector<HTMLInputElement>('[name="confirmPassword"]')?.focus();
  return matches;
}

export function NewPasswordFields({ label = 'New password', error }: { label?: string; error: string | null }) {
  return (
    <>
      <PasswordField
        label={label}
        name="newPassword"
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
      />
      <PasswordField
        label={`Confirm ${label.toLowerCase()}`}
        name="confirmPassword"
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        error={error}
      />
    </>
  );
}
