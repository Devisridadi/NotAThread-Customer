'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';
import { AddressForm } from './address-form';

/** An "add address" button that opens the form in place, for use during checkout. */
export function AddAddress() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-3">
      <Notice tone="success">{saved && 'Your new address is saved.'}</Notice>
      {open ? (
        <AddressForm
          address={null}
          onSaved={() => {
            setOpen(false);
            setSaved(true);
            // Loads the list again, with the new address in it.
            router.refresh();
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
