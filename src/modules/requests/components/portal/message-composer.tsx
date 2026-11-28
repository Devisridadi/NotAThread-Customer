'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField } from '@/shared/ui/form-field';
import { Notice } from '@/shared/ui/notice';

export function MessageComposer() {
  const [sent, setSent] = useState(false);

  return (
    <form {...previewSubmit(() => setSent(true))} onChange={() => setSent(false)} className="space-y-3">
      <TextAreaField label="Your message" name="body" maxLength={1000} required />
      <button type="submit" className={`${buttonClass()} w-full sm:w-auto`}>
        <Send aria-hidden="true" className="size-4" />
        Send message
      </button>
      <Notice tone="success">{sent && 'Preview: your message was not sent.'}</Notice>
    </form>
  );
}
