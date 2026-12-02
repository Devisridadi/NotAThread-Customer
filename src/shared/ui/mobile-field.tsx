'use client';

import { COUNTRIES, HOME_COUNTRY } from '@nat/contracts/countries';
import { useId, useState, type ComponentProps } from 'react';
import { splitPhone } from '@/shared/lib/phone';
import { TextField } from './form-field';

type MobileFieldProps = Partial<Omit<ComponentProps<typeof TextField>, 'type' | 'prefix' | 'leading' | 'trailing' | 'defaultValue'>> & {
  /** A saved number with its country code, or just the digits of an Indian one. */
  defaultValue?: string;
};

/** A mobile number from any country: the country code, then the number. Read it with `phone()`. */
export function MobileField({ label = 'Mobile number', hint, name = 'mobile', defaultValue, form, ...input }: MobileFieldProps) {
  const saved = splitPhone(defaultValue);
  const [country, setCountry] = useState(saved.country);
  const codeId = useId();
  const home = country === HOME_COUNTRY;

  return (
    <TextField
      inputMode="tel"
      autoComplete="tel-national"
      maxLength={20}
      required
      {...input}
      name={name}
      form={form}
      defaultValue={saved.number}
      label={label}
      hint={hint ?? (home ? '10 digits, without +91.' : 'Your number without the country code.')}
      type="tel"
      leading={
        <>
          <label htmlFor={codeId} className="sr-only">
            Country code
          </label>
          <select
            id={codeId}
            name={`${name}Country`}
            form={form}
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            autoComplete="tel-country-code"
            className="min-h-12 w-24 shrink-0 rounded-2xl border border-text-muted/50 bg-surface px-2 text-base text-text"
          >
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.code}>
                +{item.dial} {item.name}
              </option>
            ))}
          </select>
        </>
      }
    />
  );
}
