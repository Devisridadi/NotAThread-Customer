/** Turning the two parts of a phone field into one number, and back. */
import { COUNTRIES, HOME_COUNTRY } from '@nat/contracts/countries';

/** Where several countries share a dialling code, the one a saved number is shown under. */
const SHARED: Record<string, string> = { '1': 'US', '7': 'RU', '39': 'IT' };

export function splitPhone(value: string | undefined): { country: string; number: string } {
  if (!value?.startsWith('+')) return { country: HOME_COUNTRY, number: value ?? '' };
  const digits = value.slice(1);
  // The longest dialling code that fits.
  for (let length = 3; length > 0; length -= 1) {
    const dial = digits.slice(0, length);
    const code = SHARED[dial] ?? COUNTRIES.find((item) => item.dial === dial)?.code;
    if (code) return { country: code, number: digits.slice(length) };
  }
  return { country: HOME_COUNTRY, number: value };
}

/**
 * The number typed into a `MobileField`, with its country code. A number typed with `+` is taken as it
 * is, and Indian digits are left for the shared rules, which add +91.
 */
export function joinPhone(number: string, country: string): string {
  if (!number || number.startsWith('+') || country === HOME_COUNTRY) return number;
  const dial = COUNTRIES.find((item) => item.code === country)?.dial;
  return dial ? `+${dial}${number.replace(/\D/g, '').replace(/^0+/, '')}` : number;
}
