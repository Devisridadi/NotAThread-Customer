import { TextField } from '@/shared/ui/form-field';

/** A ten-digit Indian mobile number. The API stores it with the country code. */
export function MobileField({ label = 'Mobile number', defaultValue }: { label?: string; defaultValue?: string }) {
  return (
    <TextField
      label={label}
      name="mobile"
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      prefix="+91"
      pattern="[0-9]{10}"
      maxLength={10}
      title="Enter a 10-digit mobile number"
      hint="10 digits, without +91."
      defaultValue={defaultValue}
      required
    />
  );
}
