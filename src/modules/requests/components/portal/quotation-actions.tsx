'use client';

import { localityLine } from '@nat/contracts/countries';
import type { Address } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, UNREACHABLE } from '@/shared/lib/api-client';
import { buttonClass } from '@/shared/ui/button-link';
import { ConfirmStep } from '@/shared/ui/confirm-step';
import { SelectField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { acceptQuotation, rejectQuotation } from '../../services/requests.client';

interface QuotationActionsProps {
  reference: string;
  version: number;
  total: string;
  /** The customer's saved addresses: accepting needs one to deliver to. */
  addresses: Address[];
}

/** Accept or reject the quotation that is waiting for a reply. */
export function QuotationActions({ reference, version, total, addresses }: QuotationActionsProps) {
  const router = useRouter();
  const [choice, setChoice] = useState<'accept' | 'reject' | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [addressId, setAddressId] = useState(() => (addresses.find((item) => item.isDefault) ?? addresses[0])?.id ?? '');

  const choose = (next: 'accept' | 'reject') => {
    setMessage(null);
    setProblem(null);
    setChoice(next);
  };

  const confirm = async () => {
    if (pending) return;
    setPending(true);
    try {
      await (choice === 'accept' ? acceptQuotation(reference, version, addressId) : rejectQuotation(reference, version));
      setMessage(choice === 'accept' ? 'You accepted the quotation. Your order is placed.' : 'You rejected the quotation.');
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : UNREACHABLE);
    }
    setPending(false);
    setChoice(null);
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <Notice tone="success">{message}</Notice>
      <Notice tone="warning">{problem}</Notice>
      {choice === 'accept' && addresses.length === 0 ? (
        <div className="space-y-3 rounded-2xl bg-surface-muted p-4">
          <p className="text-sm font-semibold">Add a delivery address first, then accept the quotation.</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={routes.account.addresses()} className={buttonClass()}>
              Add an address
            </Link>
            <button type="button" onClick={() => setChoice(null)} className={buttonClass('outline')}>
              Go back
            </button>
          </div>
        </div>
      ) : choice ? (
        <div className="space-y-3">
          {choice === 'accept' && (
            <SelectField
              label="Deliver to"
              placeholder="Choose an address"
              required
              value={addressId}
              defaultValue={undefined}
              onChange={(event) => setAddressId(event.target.value)}
              options={addresses.map((item) => ({ value: item.id, label: `${item.label}: ${item.line1}, ${localityLine(item)}` }))}
            />
          )}
          <ConfirmStep
            question={
              choice === 'accept' ? `Accept version ${version} for ${total}?` : `Reject version ${version} of the quotation?`
            }
            confirmLabel={pending ? 'Please wait…' : choice === 'accept' ? 'Yes, accept' : 'Yes, reject'}
            cancelLabel="Go back"
            onConfirm={() => void confirm()}
            onCancel={() => setChoice(null)}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => choose('accept')} className={buttonClass()}>
            Accept quotation
          </button>
          <button type="button" onClick={() => choose('reject')} className={buttonClass('outline')}>
            Reject
          </button>
        </div>
      )}
    </div>
  );
}
