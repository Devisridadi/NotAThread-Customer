'use client';

import { localityLine } from '@nat/contracts/countries';
import type { Address } from '@nat/contracts/entities';
import { MapPin, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { ApiError, UNREACHABLE } from '@/shared/lib/api-client';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { changeAddress, removeAddress } from '../../services/account.service';
import { AddressForm } from './address-form';

const ACTION =
  'inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold hover:bg-surface-muted disabled:opacity-50';

interface AddressBookProps {
  addresses: Address[];
  deliveryNote: string;
}

/** Saved addresses. After a change the page asks the server for the list again. */
export function AddressBook({ addresses: items, deliveryNote }: AddressBookProps) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  /** True while a change is on its way to the server. */
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const busy = sending || refreshing;
  /** `new`, the id of the address being edited, or null when the form is closed. */
  const [editing, setEditing] = useState<string | null>(null);
  /** The address waiting for a "remove" confirmation. */
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const open = (id: string) => {
    setMessage(null);
    setProblem(null);
    setRemoving(null);
    setEditing(id);
  };

  const reload = () => startRefresh(() => router.refresh());

  /** Sends one change, then shows the server's list. */
  const change = async (send: () => Promise<unknown>, done: string) => {
    setMessage(null);
    setProblem(null);
    setSending(true);
    try {
      await send();
      setMessage(done);
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : UNREACHABLE);
    } finally {
      setRemoving(null);
      setSending(false);
      reload();
    }
  };

  const makeDefault = (id: string) =>
    change(() => changeAddress(id, { isDefault: true }), 'Default address changed.');

  const remove = (id: string) => change(() => removeAddress(id), 'Address removed.');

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
        <Notice tone="warning">{problem}</Notice>
        {editing !== null ? (
          <div className="max-w-6xl">
            <AddressForm
              key={editing}
              address={items.find((item) => item.id === editing) ?? null}
              onSaved={() => {
                setEditing(null);
                setMessage('Address saved.');
                reload();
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
                  {localityLine(item)}
                  <br />
                  {item.phoneE164}
                </address>
                <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-border pt-3">
                  {removing === item.id ? (
                    <>
                      <span className="px-3 text-sm">Remove this address?</span>
                      <button type="button" disabled={busy} onClick={() => remove(item.id)} className={`${ACTION} text-danger`}>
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
                        <button type="button" disabled={busy} onClick={() => makeDefault(item.id)} className={`${ACTION} text-brand`}>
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
