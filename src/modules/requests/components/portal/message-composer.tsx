'use client';

import { requestMessageSchema } from '@nat/contracts/requests';
import { Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { createUploader } from '@/shared/lib/upload';
import { text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { PhotoPicker, type Photo } from '@/shared/ui/photo-picker';
import { sendRequestMessage } from '../../services/requests.client';

/** Photos allowed on one message, matching the limit for a request. */
const MAX_PHOTOS = 5;

export function MessageComposer({ reference }: { reference: string }) {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  /** Changes after each message, which empties the photo picker. */
  const [round, setRound] = useState(0);
  const photos = useRef<Photo[]>([]);
  const [uploader] = useState(() => createUploader('request'));
  const form = useApiForm();

  return (
    <form
      {...form.props(async (data, element) => {
        setSent(false);
        form.check(requestMessageSchema, { body: text(data, 'body') });
        const attachmentFileIds = await uploader(photos.current.flatMap((photo) => (photo.file ? [photo.file] : [])));
        await sendRequestMessage(reference, { body: text(data, 'body'), attachmentFileIds });
        element.reset();
        photos.current = [];
        setRound((value) => value + 1);
        setSent(true);
        router.refresh();
      })}
      onChange={() => setSent(false)}
      className="space-y-3"
    >
      <TextAreaField label="Your message" name="body" maxLength={1000} required />
      <PhotoPicker key={round} label="Photos" maxFiles={MAX_PHOTOS} onChange={(list) => (photos.current = list)} />
      <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full sm:w-auto`}>
        <Send aria-hidden="true" className="size-4" />
        {form.pending ? 'Sending…' : 'Send message'}
      </button>
      <Notice tone="success">{sent && 'Your message was sent.'}</Notice>
      <Notice tone="warning">{form.message}</Notice>
    </form>
  );
}
