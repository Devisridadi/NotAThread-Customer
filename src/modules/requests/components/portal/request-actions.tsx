'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { ConfirmStep } from '@/shared/ui/confirm-step';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';

interface RequestActionsProps {
  reference: string;
  canWithdraw: boolean;
}

/** Help and withdrawal. */
export function RequestActions({ reference, canWithdraw }: RequestActionsProps) {
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <Panel title="Need something?">
      <div className="space-y-3">
        <Notice tone="success">{message}</Notice>
        <Link href={routes.customerContact()} className={`${buttonClass('outline')} w-full`}>
          Contact us
        </Link>
        {canWithdraw &&
          (confirming ? (
            <ConfirmStep
              question={`Withdraw request ${reference}?`}
              confirmLabel="Yes, withdraw"
              cancelLabel="Keep request"
              onConfirm={() => {
                setConfirming(false);
                setMessage('Preview: the request was not withdrawn.');
              }}
              onCancel={() => setConfirming(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setMessage(null);
                setConfirming(true);
              }}
              className="min-h-11 w-full rounded-full text-sm font-semibold text-danger hover:bg-surface-muted"
            >
              Withdraw request
            </button>
          ))}
      </div>
    </Panel>
  );
}
