import type { ComponentProps } from 'react';
import { TextField } from './form-field';

type MobileFieldProps = Partial<Omit<ComponentProps<typeof TextField>, 'type' | 'prefix' | 'trailing'>>;

/** A ten-digit Indian mobile number. The API stores it with the country code. */
export function MobileField({ label = 'Mobile number', hint = '10 digits, without +91.', ...input }: MobileFieldProps) {
  return (
    <TextField
      name="mobile"
      inputMode="numeric"
      autoComplete="tel-national"
      pattern="[0-9]{10}"
      maxLength={10}
      title="Enter a 10-digit mobile number"
      required
      {...input}
      label={label}
      hint={hint}
      type="tel"
      prefix="+91"
    />
  );
}
