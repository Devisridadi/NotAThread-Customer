'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, UNREACHABLE } from '@/shared/lib/api-client';
import { buttonClass } from '@/shared/ui/button-link';
import { ConfirmStep } from '@/shared/ui/confirm-step';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';
import { withdrawRequest } from '../../services/requests.client';

interface RequestActionsProps {
  reference: string;
  canWithdraw: boolean;
}

/** Help and withdrawal. */
export function RequestActions({ reference, canWithdraw }: RequestActionsProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const withdraw = async () => {
    setConfirming(false);
    try {
      await withdrawRequest(reference);
      setMessage('Your request was withdrawn.');
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : UNREACHABLE);
    }
    router.refresh();
  };

  return (
    <Panel title="Need something?">
      <div className="space-y-3">
        <Notice tone="success">{message}</Notice>
        <Notice tone="warning">{problem}</Notice>
        <Link href={routes.customerContact()} className={`${buttonClass('outline')} w-full`}>
          Contact us
        </Link>
        {canWithdraw &&
          (confirming ? (
            <ConfirmStep
              question={`Withdraw request ${reference}?`}
              confirmLabel="Yes, withdraw"
              cancelLabel="Keep request"
              onConfirm={() => void withdraw()}
              onCancel={() => setConfirming(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setMessage(null);
                setProblem(null);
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
