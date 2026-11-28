'use client';

import type { Address } from '@nat/contracts/entities';
import { MapPin, Plus } from 'lucide-react';
import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { AddressForm } from './address-form';

const ACTION = 'inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold hover:bg-surface-muted';

interface AddressBookProps {
  addresses: Address[];
  deliveryNote: string;
}

/** Saved addresses. Changes stay on screen only until the API exists. */
export function AddressBook({ addresses, deliveryNote }: AddressBookProps) {
  const [items, setItems] = useState(addresses);
  /** `new`, the id of the address being edited, or null when the form is closed. */
  const [editing, setEditing] = useState<string | null>(null);
  /** The address waiting for a "remove" confirmation. */
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const open = (id: string) => {
    setMessage(null);
    setRemoving(null);
    setEditing(id);
  };

  const makeDefault = (id: string) => {
    setItems((list) => list.map((item) => ({ ...item, isDefault: item.id === id })));
    setMessage('Default address changed. (Preview: it returns when you reload.)');
  };

  const remove = (id: string) => {
    setItems((list) => list.filter((item) => item.id !== id));
    setRemoving(null);
    setMessage('Address removed. (Preview: it returns when you reload.)');
  };

  const addButton = (
    <button type="button" onClick={() => open('new')} className={buttonClass()}>
      <Plus aria-hidden="true" className="size-4" />
      Add address
    </button>
  );

  return (
    <>
      <PageHeader title="Addresses" description={deliveryNote} action={editing === null && items.length > 0 && addButton} />
      <div className="space-y-4">
        <Notice tone="success">{message}</Notice>
        {editing !== null ? (
          <div className="max-w-6xl">
            <AddressForm
              key={editing}
              address={items.find((item) => item.id === editing) ?? null}
              onSave={() => {
                setEditing(null);
                setMessage('Preview: the address is not saved yet.');
              }}
              onCancel={() => setEditing(null)}
            />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<MapPin className="size-6" />}
            title="No saved addresses"
            description="Add a delivery address to use at checkout."
            action={addButton}
          />
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
            {items.map((item) => (
              <li key={item.id} className="flex flex-col rounded-3xl border border-border bg-surface p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-semibold text-brand">{item.label}</h2>
                  {item.isDefault && (
                    <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold">Default</span>
                  )}
                </div>
                <address className="mt-2 flex-1 text-sm not-italic leading-6">
                  {item.recipientName}
                  <br />
                  {[item.line1, item.line2, item.landmark].filter(Boolean).join(', ')}
                  <br />
                  {item.city}, {item.state} {item.pinCode}
                  <br />
                  {item.phoneE164}
                </address>
                <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-border pt-3">
                  {removing === item.id ? (
                    <>
                      <span className="px-3 text-sm">Remove this address?</span>
                      <button type="button" onClick={() => remove(item.id)} className={`${ACTION} text-danger`}>
                        Yes, remove
                      </button>
                      <button type="button" autoFocus onClick={() => setRemoving(null)} className={ACTION}>
                        Keep
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => open(item.id)} className={`${ACTION} text-brand`}>
                        Edit<span className="sr-only"> {item.label}</span>
                      </button>
                      <button type="button" onClick={() => setRemoving(item.id)} className={`${ACTION} text-danger`}>
                        Remove<span className="sr-only"> {item.label}</span>
                      </button>
                      {!item.isDefault && (
                        <button type="button" onClick={() => makeDefault(item.id)} className={`${ACTION} text-brand`}>
                          Set as default<span className="sr-only"> for {item.label}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
