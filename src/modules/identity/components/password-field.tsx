'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { TextField } from '@/shared/ui/form-field';

export const PASSWORD_MIN_LENGTH = 8;

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, 'type' | 'trailing'>;

/** A password input with a show or hide button. */
export function PasswordField(props: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;

  return (
    <TextField
      required
      {...props}
      type={shown ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          aria-pressed={shown}
          aria-label={`Show ${props.label.toLowerCase()}`}
          onClick={() => setShown((value) => !value)}
          className="flex size-11 items-center justify-center rounded-full text-text-muted hover:text-brand"
        >
          <Icon aria-hidden="true" className="size-5" />
        </button>
      }
    />
  );
}
