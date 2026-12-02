'use client';

import { COUNTRIES, HOME_COUNTRY } from '@nat/contracts/countries';
import type { Address } from '@nat/contracts/entities';
import { addressSchema } from '@nat/contracts/identity/schemas';
import { useEffect, useRef, useState } from 'react';
import { phone, text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { SelectField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';
import { addAddress, changeAddress } from '../../services/account.service';

interface AddressFormProps {
  /** The address being edited, or null for a new one. */
  address: Address | null;
  /** Called after the server has saved it. */
  onSaved: () => void;
  onCancel: () => void;
}

export function AddressForm({ address, onSaved, onCancel }: AddressFormProps) {
  const ref = useRef<HTMLFormElement>(null);
  const form = useApiForm({ phone: 'mobile' });
  const [country, setCountry] = useState(address?.countryCode ?? HOME_COUNTRY);
  const home = country === HOME_COUNTRY;

  // Move to the form when it opens, so keyboard and screen-reader users land in it.
  useEffect(() => {
    ref.current?.querySelector('input')?.focus();
  }, []);

  return (
    <Panel title={address ? 'Edit address' : 'New address'}>
      <form
        ref={ref}
        {...form.props(async (data) => {
          const body = {
            label: text(data, 'label'),
            recipientName: text(data, 'recipientName'),
            phone: phone(data),
            line1: text(data, 'line1'),
            line2: text(data, 'line2'),
            landmark: text(data, 'landmark'),
            city: text(data, 'city'),
            state: text(data, 'state'),
            pinCode: text(data, 'pinCode'),
            countryCode: country,
          };
          form.check(addressSchema, body);
          await (address ? changeAddress(address.id, body) : addAddress(body));
          onSaved();
        })}
        className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-4"
      >
        <TextField
          label="Label"
          name="label"
          placeholder="Home, work"
          maxLength={40}
          defaultValue={address?.label}
          error={form.errors.label}
          required
        />
        <TextField
          label="Recipient name"
          name="recipientName"
          autoComplete="name"
          maxLength={100}
          defaultValue={address?.recipientName}
          error={form.errors.recipientName}
          required
        />
        <MobileField
          label="Recipient mobile"
          defaultValue={address?.phoneE164}
          error={form.errors.mobile}
        />
        <SelectField
          label="Country"
          name="countryCode"
          placeholder="Choose a country"
          autoComplete="country"
          options={COUNTRIES.map((item) => ({ value: item.code, label: item.name }))}
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          required
        />
        <TextField
          key={home ? 'pin' : 'postal'}
          label={home ? 'PIN code' : 'Postal code'}
          name="pinCode"
          inputMode={home ? 'numeric' : 'text'}
          autoComplete="postal-code"
          pattern={home ? '[0-9]{6}' : undefined}
          maxLength={home ? 6 : 12}
          title={home ? 'Enter a 6-digit PIN code' : undefined}
          hint={home ? '6 digits.' : 'Leave empty if your country has none.'}
          defaultValue={address?.countryCode === country ? address.pinCode : ''}
          error={form.errors.pinCode}
          required={home}
        />
        <TextField
          label="Flat, house or building"
          name="line1"
          autoComplete="address-line1"
          maxLength={120}
          defaultValue={address?.line1}
          error={form.errors.line1}
          className="@lg:col-span-2"
          required
        />
        <TextField
          label="Street or area"
          name="line2"
          autoComplete="address-line2"
          maxLength={120}
          defaultValue={address?.line2 ?? ''}
          error={form.errors.line2}
          className="@lg:col-span-2"
        />
        <TextField
          label="Landmark"
          name="landmark"
          maxLength={120}
          defaultValue={address?.landmark ?? ''}
          error={form.errors.landmark}
          className="@lg:col-span-2"
        />
        <TextField
          label="City"
          name="city"
          autoComplete="address-level2"
          maxLength={60}
          defaultValue={address?.city}
          error={form.errors.city}
          required
        />
        <TextField
          key={home ? 'state' : 'region'}
          label={home ? 'State' : 'State or region'}
          name="state"
          autoComplete="address-level1"
          maxLength={60}
          defaultValue={address?.countryCode === country ? address.state : home && !address ? 'Andhra Pradesh' : ''}
          error={form.errors.state}
          required={home}
        />
        <div className={form.message ? '@lg:col-span-2 @4xl:col-span-4' : 'sr-only'}>
          <Notice tone="warning">{form.message}</Notice>
        </div>
        <div className="flex flex-col gap-3 @lg:col-span-2 @lg:flex-row @4xl:col-span-4">
          <button type="submit" disabled={form.pending} className={`${buttonClass()} disabled:opacity-60`}>
            {form.pending ? 'Saving…' : 'Save address'}
          </button>
          <button type="button" onClick={onCancel} disabled={form.pending} className={buttonClass('outline')}>
            Cancel
          </button>
        </div>
      </form>
    </Panel>
  );
}
