'use client';

import type { Address } from '@nat/contracts/entities';
import { useEffect, useRef } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Panel } from '@/shared/ui/panel';

interface AddressFormProps {
  /** The address being edited, or null for a new one. */
  address: Address | null;
  onSave: () => void;
  onCancel: () => void;
}

export function AddressForm({ address, onSave, onCancel }: AddressFormProps) {
  const ref = useRef<HTMLFormElement>(null);

  // Move to the form when it opens, so keyboard and screen-reader users land in it.
  useEffect(() => {
    ref.current?.querySelector('input')?.focus();
  }, []);

  return (
    <Panel title={address ? 'Edit address' : 'New address'}>
      <form ref={ref} {...previewSubmit(onSave)} className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-4">
        <TextField label="Label" name="label" placeholder="Home, work" defaultValue={address?.label} required />
        <TextField
          label="Recipient name"
          name="recipientName"
          autoComplete="name"
          defaultValue={address?.recipientName}
          required
        />
        <MobileField label="Recipient mobile" defaultValue={address?.phoneE164.replace(/^\+91/, '')} />
        <TextField
          label="PIN code"
          name="pinCode"
          inputMode="numeric"
          autoComplete="postal-code"
          pattern="[0-9]{6}"
          maxLength={6}
          title="Enter a 6-digit PIN code"
          hint="6 digits."
          defaultValue={address?.pinCode}
          required
        />
        <TextField
          label="Flat, house or building"
          name="line1"
          autoComplete="address-line1"
          defaultValue={address?.line1}
          className="@lg:col-span-2"
          required
        />
        <TextField
          label="Street or area"
          name="line2"
          autoComplete="address-line2"
          defaultValue={address?.line2 ?? ''}
          className="@lg:col-span-2"
        />
        <TextField label="Landmark" name="landmark" defaultValue={address?.landmark ?? ''} className="@lg:col-span-2" />
        <TextField label="City" name="city" autoComplete="address-level2" defaultValue={address?.city} required />
        <TextField
          label="State"
          name="state"
          autoComplete="address-level1"
          defaultValue={address?.state ?? 'Andhra Pradesh'}
          required
        />
        <div className="flex flex-col gap-3 @lg:col-span-2 @lg:flex-row @4xl:col-span-4">
          <button type="submit" className={buttonClass()}>
            Save address
          </button>
          <button type="button" onClick={onCancel} className={buttonClass('outline')}>
            Cancel
          </button>
        </div>
      </form>
    </Panel>
  );
}
