'use client';

import { contactSchema } from '@nat/contracts/content/site';
import { Send } from 'lucide-react';
import { useState } from 'react';
import { raw, text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { sendContactMessage } from '../../services/contact.client';

export interface ContactDefaults {
  name: string;
  email: string;
  /** Ten digits, without the country code. */
  mobile: string;
}

/** The enquiry form. The message is saved for the business and emailed to it. */
export function ContactForm({ defaults }: { defaults: ContactDefaults }) {
  const [done, setDone] = useState<string | null>(null);
  const form = useApiForm();

  return (
    <form
      {...form.props(async (data, element) => {
        setDone(null);
        const body = {
          name: text(data, 'name'),
          email: text(data, 'email'),
          mobile: text(data, 'mobile'),
          message: text(data, 'message'),
          website: raw(data, 'website'),
        };
        form.check(contactSchema, body);
        setDone((await sendContactMessage(body)).message);
        element.reset();
      })}
      onChange={() => setDone(null)}
      className="space-y-4"
    >
      <div className="grid gap-4 @xl:grid-cols-2">
        <TextField name="name" label="Name" autoComplete="name" defaultValue={defaults.name} maxLength={80} error={form.errors.name} required />
        <TextField name="email" type="email" label="Email" autoComplete="email" defaultValue={defaults.email} error={form.errors.email} required />
      </div>
      <MobileField required={false} defaultValue={defaults.mobile} error={form.errors.mobile} />
      <TextAreaField name="message" label="Your message" rows={6} minLength={10} maxLength={2000} required />
      {/* People never see this box; a program that fills it in is ignored. */}
      <div aria-hidden="true" className="sr-only">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" />
        </label>
      </div>
      <Notice tone="success">{done}</Notice>
      <Notice tone="warning">{form.message && [form.message, form.errors.message].filter(Boolean).join(' ')}</Notice>
      <button type="submit" disabled={form.pending} className={buttonClass()}>
        <Send aria-hidden="true" className="size-4" />
        {form.pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
