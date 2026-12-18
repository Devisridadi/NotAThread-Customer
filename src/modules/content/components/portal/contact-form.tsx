'use client';

import { contactSchema } from '@nat/contracts/content/site';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { phone, raw, text, useApiForm } from '@/shared/lib/use-api-form';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
// PHASE 2: messages were saved for the admin through the API (see the comments at the end of this file).
// import { sendContactMessage } from '../../services/contact.client';

export interface ContactDefaults {
  name: string;
  email: string;
  /** Ten digits, without the country code. */
  mobile: string;
}

/**
 * The enquiry form. For now the message goes to the shop's WhatsApp: pressing the button opens a chat
 * with the message already typed, and the visitor presses send there.
 */
export function ContactForm({ defaults, whatsapp }: { defaults: ContactDefaults; whatsapp: string | null }) {
  const [done, setDone] = useState<string | null>(null);
  const form = useApiForm();

  return (
    <form
      {...form.props(async (data, element) => {
        setDone(null);
        const body = {
          name: text(data, 'name'),
          email: text(data, 'email'),
          mobile: phone(data),
          message: text(data, 'message'),
          website: raw(data, 'website'),
        };
        form.check(contactSchema, body);
        // A program that fills the hidden box gets no chat.
        if (body.website) return;
        const lines = [
          `Hi Not a Thread, I am ${body.name}.`,
          '',
          body.message,
          '',
          `Email: ${body.email}`,
          ...(data.get('mobile') && text(data, 'mobile') ? [`Mobile: ${body.mobile}`] : []),
        ];
        const link = whatsappLink(whatsapp, lines.join('\n'));
        // Not "noopener": a blocked pop-up is detected by the missing window and the page itself opens the chat.
        if (!window.open(link, '_blank')) window.location.assign(link);
        setDone('WhatsApp is open with your message. Press send there and we will reply.');
        element.reset();
        // PHASE 2: setDone((await sendContactMessage(body)).message);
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
      <button type="submit" disabled={form.pending || !whatsapp} className={`${buttonClass()} disabled:opacity-50`}>
        <MessageCircle aria-hidden="true" className="size-4" />
        Send on WhatsApp
      </button>
      {!whatsapp && <p className="text-sm text-text-muted">Our WhatsApp number is being added. Please email or call us for now.</p>}
    </form>
  );
}
