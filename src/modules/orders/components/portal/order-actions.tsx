'use client';

import type { Order } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '@/shared/lib/api-client';
import { cancelOrder } from '@/shared/lib/shop-api';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';

/** Help and cancellation. The server decides whether an order can still be cancelled. */
export function OrderActions({ order }: { order: Order }) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Move to the cancel form when it opens.
  useEffect(() => {
    if (cancelling) formRef.current?.querySelector('textarea')?.focus();
  }, [cancelling]);

  const cancel = async (data: FormData) => {
    setBusy(true);
    setProblem(null);
    try {
      await cancelOrder(order.ref, String(data.get('reason') ?? '').trim() || null);
      setCancelling(false);
      setMessage('Your order was cancelled.');
      router.refresh();
    } catch (failure) {
      setProblem(failure instanceof ApiError ? failure.message : 'Something went wrong. Please try again.');
      // The order may have moved on: show its newest state.
      if (failure instanceof ApiError && failure.code === 'CANCELLATION_NOT_ALLOWED') router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Need something?">
      <div className="space-y-4">
        <Notice tone="success">{message}</Notice>
        <Notice tone="warning">{problem}</Notice>
        {cancelling ? (
          <form
            ref={formRef}
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              void cancel(new FormData(event.currentTarget));
            }}
            className="space-y-4"
          >
            <p className="text-sm font-semibold">Cancel order {order.ref}?</p>
            <TextAreaField label="Reason (optional)" name="reason" maxLength={300} />
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="submit" disabled={busy} className={`${buttonClass()} disabled:opacity-50`}>
                {busy ? 'Cancelling…' : 'Yes, cancel order'}
              </button>
              <button type="button" onClick={() => setCancelling(false)} className={buttonClass('outline')}>
                Keep order
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            <Link href={routes.customerContact()} className={buttonClass('outline')}>
              Contact us
            </Link>
            {order.canCustomerCancel && (
              <button
                type="button"
                onClick={() => {
                  setMessage(null);
                  setCancelling(true);
                }}
                className="min-h-11 rounded-full text-sm font-semibold text-danger hover:bg-surface-muted"
              >
                Cancel order
              </button>
            )}
          </div>
        )}
        {!order.canCustomerCancel && order.status !== 'cancelled' && order.status !== 'delivered' && (
          <p className="text-sm text-text-muted">This order can no longer be cancelled online.</p>
        )}
      </div>
    </Panel>
  );
}
