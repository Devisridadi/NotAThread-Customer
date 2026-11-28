'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { AddressForm } from './address-form';

/** An "add address" button that opens the form in place, for use during checkout. */
export function AddAddress() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-3">
      <Notice tone="success">{saved && 'Preview: the new address is not saved, so it cannot be selected yet.'}</Notice>
      {open ? (
        <AddressForm
          address={null}
          onSave={() => {
            setOpen(false);
            setSaved(true);
          }}
          onCancel={() => setOpen(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setSaved(false);
            setOpen(true);
          }}
          className={buttonClass('outline')}
        >
          <Plus aria-hidden="true" className="size-4" />
          Add a new address
        </button>
      )}
    </div>
  );
}
