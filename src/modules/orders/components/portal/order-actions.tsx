'use client';

import type { Order } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Download, Star } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { Panel } from '@/shared/ui/panel';

/** The review form, opened on the order's first item. */
function reviewHref(order: Order): string {
  const query = new URLSearchParams({ order: order.ref, product: order.items[0]?.productId ?? '' });
  return `${routes.account.newReview()}?${query}`;
}

/** Receipt, review, help and cancellation. The API decides what an order allows. */
export function OrderActions({ order }: { order: Order }) {
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Move to the cancel form when it opens.
  useEffect(() => {
    if (cancelling) formRef.current?.querySelector('textarea')?.focus();
  }, [cancelling]);

  return (
    <Panel title="Need something?">
      <div className="space-y-4">
        <Notice tone="success">{message}</Notice>
        {cancelling ? (
          <form
            ref={formRef}
            {...previewSubmit(() => {
              setCancelling(false);
              setMessage('Preview: the order was not cancelled.');
            })}
            className="space-y-4"
          >
            <p className="text-sm font-semibold">Cancel order {order.ref}?</p>
            <TextAreaField label="Reason" name="reason" maxLength={500} />
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="submit" className={buttonClass()}>
                Yes, cancel order
              </button>
              <button type="button" onClick={() => setCancelling(false)} className={buttonClass('outline')}>
                Keep order
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            {order.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => setMessage('Preview: there is no receipt file yet.')}
                className={buttonClass('outline')}
              >
                <Download aria-hidden="true" className="size-4" />
                Download receipt
              </button>
            )}
            {order.status === 'delivered' && (
              <Link href={reviewHref(order)} className={buttonClass()}>
                <Star aria-hidden="true" className="size-4" />
                Write a review
              </Link>
            )}
            <Link href={routes.contact()} className={buttonClass('outline')}>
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
