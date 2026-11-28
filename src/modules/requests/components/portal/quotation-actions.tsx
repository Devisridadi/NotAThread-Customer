'use client';

import { useState } from 'react';
import { buttonClass } from '@/shared/ui/button-link';
import { ConfirmStep } from '@/shared/ui/confirm-step';
import { Notice } from '@/shared/ui/notice';

interface QuotationActionsProps {
  version: number;
  total: string;
}

/** Accept or reject the quotation that is waiting for a reply. */
export function QuotationActions({ version, total }: QuotationActionsProps) {
  const [choice, setChoice] = useState<'accept' | 'reject' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const choose = (next: 'accept' | 'reject') => {
    setMessage(null);
    setChoice(next);
  };

  const confirm = () => {
    setMessage(`Preview: the quotation was not ${choice === 'accept' ? 'accepted' : 'rejected'}.`);
    setChoice(null);
  };

  return (
    <div className="space-y-3">
      <Notice tone="success">{message}</Notice>
      {choice ? (
        <ConfirmStep
          question={
            choice === 'accept' ? `Accept version ${version} for ${total}?` : `Reject version ${version} of the quotation?`
          }
          confirmLabel={choice === 'accept' ? 'Yes, accept' : 'Yes, reject'}
          cancelLabel="Go back"
          onConfirm={confirm}
          onCancel={() => setChoice(null)}
        />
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
