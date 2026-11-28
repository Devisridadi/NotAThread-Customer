'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';
import { PhotoPicker } from '@/shared/ui/photo-picker';

/** Photos allowed on one message, matching the limit for a request. */
const MAX_PHOTOS = 5;

export function MessageComposer() {
  const [sent, setSent] = useState(false);
  /** Changes after each message, which empties the photo picker. */
  const [round, setRound] = useState(0);

  return (
    <form
      {...previewSubmit((_, form) => {
        form.reset();
        setRound((value) => value + 1);
        setSent(true);
      })}
      onChange={() => setSent(false)}
      className="space-y-3"
    >
      <TextAreaField label="Your message" name="body" maxLength={1000} required />
      <PhotoPicker key={round} label="Photos" maxFiles={MAX_PHOTOS} />
      <button type="submit" className={`${buttonClass()} w-full sm:w-auto`}>
        <Send aria-hidden="true" className="size-4" />
        Send message
      </button>
      <Notice tone="success">{sent && 'Preview: your message was not sent.'}</Notice>
    </form>
  );
}
