import { routes } from '@nat/contracts/routes';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { formatDate } from '@/shared/lib/format';
import { BackLink } from '@/shared/ui/back-link';
import { PageHeader } from '@/shared/ui/page-header';
import { Panel } from '@/shared/ui/panel';
import { StatusBadge } from '@/shared/ui/status-badge';
import type { CustomRequestDetail } from '../../services/requests.service';
import { canWithdraw, KIND_LABELS, REQUEST_STATUS } from '../request-labels';
import { MessageThread } from './message-thread';
import { QuotationPanel } from './quotation-panel';
import { RequestActions } from './request-actions';

interface RequestDetailProps {
  detail: CustomRequestDetail;
  collectionName: string | null;
  /** Progress and payment of the linked order, supplied by the page once a quotation is accepted. */
  progress: ReactNode;
}

export function RequestDetail({ detail, collectionName, progress }: RequestDetailProps) {
  const { request, quotations, messages } = detail;
  const status = REQUEST_STATUS[request.status];
  const facts = [
    ['Type', `${KIND_LABELS[request.kind]} order`],
    ['Collection', collectionName],
    ['Quantity', String(request.quantity)],
    ['Size', request.requestedSize],
    ['Colours', request.preferredColours],
    ['Design preferences', request.designPreferences],
    ['Names or message', request.namesOrMessages],
    ['Needed by', request.neededByDate && formatDate(request.neededByDate)],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <>
      <BackLink href={routes.customOrders.list()} label="All requests" />
      <PageHeader
        title={request.ref}
        description={`Sent on ${formatDate(request.createdAt)}`}
        action={<StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      />
      <p className="mb-6 rounded-2xl bg-surface-muted px-4 py-3 text-sm">{status.explanation}</p>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <QuotationPanel quotations={quotations} awaitingReply={request.status === 'quoted'} />
          {progress}
          <Panel title="Your request">
            <p className="text-sm">{request.description}</p>
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-text-muted">{label}</dt>
                  <dd className="break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {request.attachments.length > 0 && (
              <ul aria-label="Reference photos" className="mt-4 flex flex-wrap gap-3">
                {request.attachments.map((file) => (
                  <li key={file.id}>
                    <Image
                      src={file.url}
                      alt={file.alt ?? 'Reference photo'}
                      width={112}
                      height={112}
                      sizes="7rem"
                      className="size-28 rounded-2xl border border-border object-cover"
                    />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <MessageThread messages={messages} canReply={request.status !== 'withdrawn'} />
        </div>
        <RequestActions reference={request.ref} canWithdraw={canWithdraw(request.status)} />
      </div>
    </>
  );
}
