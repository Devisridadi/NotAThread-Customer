'use client';

import type { FileRef, IsoDateTime, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Star } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatDate } from '@/shared/lib/format';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { Confirmation } from '@/shared/ui/confirmation';
import { EmptyState } from '@/shared/ui/empty-state';
import { TextAreaField } from '@/shared/ui/form-field';
import { Media } from '@/shared/ui/media';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { PhotoPicker } from '@/shared/ui/photo-picker';
import { RatingInput } from './rating-input';

/** Photos allowed on one review (ARCHITECTURE.md D9). */
const MAX_PHOTOS = 3;

/** A delivered item that has not been reviewed yet. */
export interface ReviewTarget {
  orderRef: string;
  productId: Uuid;
  name: string;
  image: FileRef | null;
  deliveredAt: IsoDateTime | null;
}

const keyOf = (target: ReviewTarget) => `${target.orderRef}:${target.productId}`;

interface ReviewFormProps {
  targets: ReviewTarget[];
  /** The item named in the address, if any. */
  requested: { orderRef: string; productId: string | null } | null;
}

export function ReviewForm({ targets, requested }: ReviewFormProps) {
  const match = targets.find(
    (target) =>
      target.orderRef === requested?.orderRef && (!requested.productId || target.productId === requested.productId),
  );
  const [selected, setSelected] = useState(() => {
    const first = match ?? targets[0];
    return first ? keyOf(first) : '';
  });
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Confirmation
        title="Thank you"
        message="Preview: your review was not sent. Once this is connected, it appears after we approve it."
      >
        <Link href={routes.orders.list()} className={buttonClass()}>
          Back to my orders
        </Link>
      </Confirmation>
    );
  }

  return (
    <>
      <PageHeader title="Write a review" description="Share how your piece turned out." />
      <div className="max-w-3xl space-y-4">
        {requested && !match && (
          <Notice>That item cannot be reviewed. Reviews open once an order is delivered, one for each item.</Notice>
        )}
        {targets.length === 0 ? (
          <EmptyState
            icon={<Star className="size-6" />}
            title="Nothing to review yet"
            description="You can review an item after its order is delivered."
            action={
              <Link href={routes.orders.list()} className={buttonClass()}>
                See my orders
              </Link>
            }
          />
        ) : (
          <form {...previewSubmit(() => setSent(true))} className="space-y-6">
            <Panel title="Your item">
              <fieldset className="space-y-3">
                <legend className="sr-only">Item to review</legend>
                {targets.map((target) => (
                  <label
                    key={keyOf(target)}
                    className="flex cursor-pointer items-center gap-4 rounded-2xl border border-border p-3 has-checked:border-brand has-checked:bg-surface-muted"
                  >
                    <input
                      type="radio"
                      name="item"
                      value={keyOf(target)}
                      checked={selected === keyOf(target)}
                      onChange={() => setSelected(keyOf(target))}
                      className="size-5 shrink-0 accent-brand"
                    />
                    <Media image={target.image} sizes="4rem" className="size-16 shrink-0 rounded-xl" decorative eager />
                    <span className="min-w-0 text-sm">
                      <span className="block font-semibold">{target.name}</span>
                      <span className="text-text-muted">
                        {target.orderRef}
                        {target.deliveredAt && ` · Delivered ${formatDate(target.deliveredAt)}`}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>
            </Panel>
            {/* The key clears the answers when another item is chosen. */}
            <Panel key={selected} title="Your review" description="You can edit it until it is approved.">
              <div className="space-y-5">
                <RatingInput />
                <TextAreaField label="Review" name="body" rows={5} maxLength={2000} required />
                <PhotoPicker label="Photos of your piece" maxFiles={MAX_PHOTOS} />
              </div>
            </Panel>
            <button type="submit" className={`${buttonClass()} w-full sm:w-auto`}>
              Send review
            </button>
            <Notice>Preview: nothing is sent and photos are not uploaded.</Notice>
          </form>
        )}
      </div>
    </>
  );
}
