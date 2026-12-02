'use client';

import type { CustomOrder } from '@nat/contracts/entities';
import { submitRequestSchema } from '@nat/contracts/requests';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createAttemptKey, createUploader } from '@/shared/lib/upload';
import { phone, text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { Confirmation } from '@/shared/ui/confirmation';
import { SelectField, TextAreaField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { PhotoPicker, type Photo } from '@/shared/ui/photo-picker';
import { submitRequest } from '../../services/requests.client';

/** Photos allowed on one request (ARCHITECTURE.md D9). */
const MAX_PHOTOS = 5;

const COPY = {
  custom: {
    title: 'Request a custom piece',
    description: 'Tell us what you have in mind. We reply with a quotation.',
    prompt: 'Describe your idea',
    placeholder: 'What should we make, and who or what is it for?',
    quantity: '1',
    other: { label: 'Need a larger quantity?', link: 'Send a bulk enquiry', href: routes.customOrders.newBulk() },
  },
  bulk: {
    title: 'Bulk order enquiry',
    description: 'For events, gifting and larger quantities. We reply with a quotation.',
    prompt: 'Describe your requirement',
    placeholder: 'What do you need, and what is the occasion?',
    quantity: '',
    other: { label: 'Only one piece?', link: 'Request a custom piece', href: routes.customOrders.new() },
  },
} as const;

export interface Option {
  value: string;
  label: string;
}

interface RequestFormProps {
  kind: CustomOrder['kind'];
  collections: Option[];
  products: Option[];
  /** The customer's saved mobile number, without the country code. */
  defaultPhone: string;
  /** How a request proceeds, and where the business delivers. */
  steps: { title: string; body: string }[];
  deliveryNote: string;
}

export function RequestForm({ kind, collections, products, defaultPhone, steps, deliveryNote }: RequestFormProps) {
  const copy = COPY[kind];
  /** The reference of the request that was just sent. */
  const [sent, setSent] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [today, setToday] = useState<string>();
  const photos = useRef<Photo[]>([]);
  const [uploader] = useState(() => createUploader('request'));
  const [keyFor] = useState(createAttemptKey);
  const form = useApiForm({ attachmentFileIds: 'photos' });

  // Set in the browser, so a page built earlier does not carry an old date.
  useEffect(() => {
    setToday(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()));
  }, []);

  if (sent) {
    return (
      <Confirmation
        title="Request sent"
        message={`Your reference number is ${sent}. We will review it and send you a quotation.`}
      >
        <Link href={routes.customOrders.detail(sent)} className={buttonClass()}>
          View my request
        </Link>
        <button
          type="button"
          onClick={() => {
            photos.current = [];
            form.clear();
            setRound((value) => value + 1);
            setSent(null);
          }}
          className={buttonClass('outline')}
        >
          Start another
        </button>
      </Confirmation>
    );
  }

  return (
    <>
      <PageHeader title={copy.title} description={copy.description} />
      <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem] @7xl:grid-cols-[minmax(0,1fr)_22rem]">
        <form
          key={round}
          {...form.props(async (data) => {
            const body = {
              kind,
              collectionId: text(data, 'collectionId'),
              productId: text(data, 'productId'),
              description: text(data, 'description'),
              quantity: Number(text(data, 'quantity')),
              requestedSize: text(data, 'requestedSize'),
              preferredColours: text(data, 'preferredColours'),
              designPreferences: text(data, 'designPreferences'),
              namesOrMessages: text(data, 'namesOrMessages'),
              neededByDate: text(data, 'neededByDate'),
              contactPhone: phone(data, 'contactPhone'),
            };
            form.check(submitRequestSchema, body);
            const attachmentFileIds = await uploader(photos.current.flatMap((photo) => (photo.file ? [photo.file] : [])));
            const request = { ...body, attachmentFileIds };
            const made = await submitRequest(request, keyFor(request));
            setSent(made.request.ref);
          })}
          className="@container"
        >
          <div className="grid items-start gap-6 @4xl:grid-cols-2 @4xl:grid-rows-[auto_1fr] @min-[88rem]:grid-cols-3 @min-[88rem]:grid-rows-1">
            <Panel title="What you need">
              <div className="grid gap-4 @md:grid-cols-2">
                <SelectField label="Collection" name="collectionId" placeholder="Not sure yet" options={collections} />
                <SelectField label="Based on a product" name="productId" placeholder="No, a new idea" options={products} />
                <div className="@md:col-span-2">
                  <TextAreaField
                    label={copy.prompt}
                    name="description"
                    placeholder={copy.placeholder}
                    rows={5}
                    maxLength={2000}
                    required
                  />
                </div>
                <TextField
                  label="Quantity"
                  name="quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  defaultValue={copy.quantity}
                  required
                />
                <TextField label="Needed by" name="neededByDate" type="date" min={today} />
              </div>
            </Panel>
            <div className="@4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1 @min-[88rem]:row-span-1">
              <Panel title="Design details">
                <div className="grid gap-4 @md:grid-cols-2">
                  <TextField label="Size" name="requestedSize" placeholder="For example 3 ft x 2 ft" maxLength={100} />
                  <TextField label="Preferred colours" name="preferredColours" maxLength={200} />
                  <TextField label="Names or message to include" name="namesOrMessages" maxLength={200} className="@md:col-span-2" />
                  <div className="@md:col-span-2">
                    <TextAreaField label="Design preferences" name="designPreferences" maxLength={1000} />
                  </div>
                  <div className="@md:col-span-2">
                    <PhotoPicker label="Reference photos" maxFiles={MAX_PHOTOS} onChange={(list) => (photos.current = list)} />
                  </div>
                </div>
              </Panel>
            </div>
            <div className="space-y-6 @4xl:col-start-1 @min-[88rem]:col-start-3 @min-[88rem]:row-start-1">
              <Panel title="Contact">
                <MobileField
                  name="contactPhone"
                  hint="We use it only to talk about this request."
                  defaultValue={defaultPhone}
                  error={form.errors.contactPhone}
                  className="sm:max-w-sm"
                />
              </Panel>
              <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full sm:w-auto`}>
                {form.pending ? 'Sending…' : 'Send request'}
              </button>
              <Notice tone="warning">{form.message && [form.message, ...Object.values(form.errors)].join(' ')}</Notice>
          </div>
          </div>
        </form>
        <div className="space-y-6">
          <Panel title="How it works">
            <ol className="space-y-4">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-3 text-sm">
                  <span
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-brand-contrast"
                  >
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-semibold">{step.title}</span>
                    <span className="text-text-muted">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-border pt-4 text-sm text-text-muted">{deliveryNote}</p>
          </Panel>
          <p className="text-sm">
            {copy.other.label}{' '}
            <Link
              href={copy.other.href}
              className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
            >
              {copy.other.link}
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
