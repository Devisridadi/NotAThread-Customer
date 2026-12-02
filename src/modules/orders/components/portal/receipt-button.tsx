'use client';

import type { PrivateFileUrl } from '@nat/contracts/files';
import { shopPaths } from '@nat/contracts/paths';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, ApiError, UNREACHABLE } from '@/shared/lib/api-client';
import { buttonClass } from '@/shared/ui/button-link';
import { Notice } from '@/shared/ui/notice';

/** Asks for a short-lived address of the private receipt, then downloads it. */
export function ReceiptButton({ orderRef }: { orderRef: string }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const download = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const { url } = await apiRequest<PrivateFileUrl>(shopPaths.receipt(orderRef));
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt-${orderRef}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : UNREACHABLE);
    }
    setBusy(false);
  };

  return (
    <div className="mt-4 space-y-3">
      <button type="button" onClick={() => void download()} disabled={busy} className={`${buttonClass('outline')} w-full`}>
        <Download aria-hidden="true" className="size-4" />
        {busy ? 'Preparing…' : 'Download receipt'}
      </button>
      <Notice tone="warning">{problem}</Notice>
    </div>
  );
}
