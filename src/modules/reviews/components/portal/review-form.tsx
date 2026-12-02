'use client';

import { createReviewSchema, updateReviewSchema, type ReviewTarget } from '@nat/contracts/reviews';
import { routes } from '@nat/contracts/routes';
import { Star } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { formatDate } from '@/shared/lib/format';
import { createUploader } from '@/shared/lib/upload';
import { text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { Confirmation } from '@/shared/ui/confirmation';
import { EmptyState } from '@/shared/ui/empty-state';
import { TextAreaField } from '@/shared/ui/form-field';
import { Media } from '@/shared/ui/media';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { PhotoPicker, type Photo } from '@/shared/ui/photo-picker';
import { createReview, updateReview } from '../../services/reviews.client';
import { RatingInput } from './rating-input';

/** Photos allowed on one review (ARCHITECTURE.md D9). */
const MAX_PHOTOS = 3;

const keyOf = (target: ReviewTarget) => `${target.orderRef}:${target.productId ?? 'custom'}`;

/** A review can be written once, and edited until it is approved (ARCHITECTURE.md D12). */
const canWrite = (target: ReviewTarget) => !target.review || target.review.status === 'pending';

interface ReviewFormProps {
  targets: ReviewTarget[];
  /** The item named in the address, if any. */
  requested: { orderRef: string; productId: string | null } | null;
}

export function ReviewForm({ targets, requested }: ReviewFormProps) {
  const open = targets.filter(canWrite);
  const named = targets.find(
    (target) =>
      target.orderRef === requested?.orderRef && (!requested.productId || target.productId === requested.productId),
  );
  const match = named && canWrite(named) ? named : null;
  const [selected, setSelected] = useState(() => {
    // The named item, or else the first one still without a review.
    const first = match ?? open.find((target) => !target.review) ?? open[0];
    return first ? keyOf(first) : '';
  });
  /** Set once the review is saved: whether it was a change. */
  const [sent, setSent] = useState<'new' | 'changed' | null>(null);
  const router = useRouter();
  const form = useApiForm({ photoFileIds: 'photos' });
  const [uploader] = useState(() => createUploader('review'));
  /** The photos chosen for the item shown; null until the picker is touched. */
  const photos = useRef<{ item: string; list: Photo[] } | null>(null);
  const chosen = open.find((target) => keyOf(target) === selected) ?? null;
  const review = chosen?.review ?? null;
  const saved: Photo[] = review?.images.map((file) => ({ id: file.id, url: file.url, name: file.alt ?? 'Review photo' })) ?? [];

  if (sent) {
    return (
      <Confirmation
        title="Thank you"
        message={sent === 'changed' ? 'Your changes are saved.' : 'Your review was sent. It appears on the site after we approve it.'}
      >
        <Link href={routes.orders.list()} className={buttonClass()}>
          Back to my orders
        </Link>
      </Confirmation>
    );
  }

  return (
    <>
      <PageHeader
        title={review ? 'Edit your review' : 'Write a review'}
        description="Share how your piece turned out."
      />
      <div className="space-y-4">
        {requested && !match && (
          <Notice>
            {named
              ? 'Your review of that item can no longer be edited.'
              : 'That item cannot be reviewed. Reviews open once an order is delivered, one for each item.'}
          </Notice>
        )}
        {open.length === 0 ? (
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
          <form
            {...form.props(async (data) => {
              if (!chosen) return;
              const list = photos.current?.item === selected ? photos.current.list : saved;
              const words = { rating: Number(text(data, 'rating') || 0), body: text(data, 'body') };
              form.check(updateReviewSchema, words);
              const sentIds = await uploader(list.flatMap((photo) => (photo.file ? [photo.file] : [])));
              const body = { ...words, photoFileIds: [...list.flatMap((photo) => (photo.id ? [photo.id] : [])), ...sentIds] };
              if (review) await updateReview(review.id, body);
              else {
                const made = { orderRef: chosen.orderRef, productId: chosen.productId, ...body };
                form.check(createReviewSchema, made);
                await createReview(made);
              }
              setSent(review ? 'changed' : 'new');
              router.refresh();
            })}
            className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] @7xl:grid-cols-[minmax(0,1fr)_minmax(0,48rem)]"
          >
            <Panel title="Your item">
              <fieldset className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-3">
                <legend className="sr-only">Item to review</legend>
                {open.map((target) => (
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
                      {target.review && <span className="block text-warning">Waiting for approval</span>}
                    </span>
                  </label>
                ))}
              </fieldset>
            </Panel>
            <div className="space-y-6">
              {/* The key clears the answers when another item is chosen. */}
              <Panel key={selected} title="Your review" description="You can edit it until it is approved.">
                <div className="space-y-5">
                  <RatingInput initial={review?.rating} />
                  <TextAreaField label="Review" name="body" rows={5} maxLength={2000} defaultValue={review?.body} required />
                  <PhotoPicker
                    label="Photos of your piece"
                    maxFiles={MAX_PHOTOS}
                    initial={saved}
                    onChange={(list) => (photos.current = { item: selected, list })}
                  />
                </div>
              </Panel>
              <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full sm:w-auto`}>
                {form.pending ? 'Sending…' : review ? 'Save changes' : 'Send review'}
              </button>
              <Notice tone="warning">{form.message && [form.message, ...Object.values(form.errors)].join(' ')}</Notice>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
