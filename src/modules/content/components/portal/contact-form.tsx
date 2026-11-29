'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';

export interface ContactDefaults {
  name: string;
  email: string;
  /** Ten digits, without the country code. */
  mobile: string;
}

/** The enquiry form. Nothing is sent until the API exists. */
export function ContactForm({ defaults }: { defaults: ContactDefaults }) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      {...previewSubmit((_, form) => {
        setMessage('Preview: your message was not sent. The contact form is not connected yet.');
        form.reset();
      })}
      className="space-y-4"
    >
      <div className="grid gap-4 @xl:grid-cols-2">
        <TextField name="name" label="Name" autoComplete="name" defaultValue={defaults.name} maxLength={80} required />
        <TextField
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          defaultValue={defaults.email}
          required
        />
      </div>
      <MobileField required={false} defaultValue={defaults.mobile} />
      <TextAreaField name="message" label="Your message" rows={6} minLength={10} maxLength={2000} required />
      <Notice tone="success">{message}</Notice>
      <button type="submit" className={buttonClass()}>
        <Send aria-hidden="true" className="size-4" />
        Send message
      </button>
    </form>
  );
}
