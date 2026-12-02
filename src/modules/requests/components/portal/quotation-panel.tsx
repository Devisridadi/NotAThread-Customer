import type { Address, QuotationVersion } from '@nat/contracts/entities';
import { formatDate, formatInr } from '@/shared/lib/format';
import { Panel } from '@/shared/ui/panel';
import { SummaryList } from '@/shared/ui/summary-list';
import { QUOTATION_STATUS_LABELS, quotationTotal } from '../request-labels';
import { QuotationActions } from './quotation-actions';

function amountRows(quotation: QuotationVersion) {
  return [
    { label: 'Amount', value: formatInr(quotation.amountPaise) },
    ...(quotation.discountPaise > 0 ? [{ label: 'Discount', value: `−${formatInr(quotation.discountPaise)}` }] : []),
    { label: 'Quoted total', value: formatInr(quotationTotal(quotation)), total: true },
  ];
}

interface QuotationPanelProps {
  /** Newest first. */
  quotations: QuotationVersion[];
  /** True while the newest version is waiting for the customer. */
  awaitingReply: boolean;
  reference: string;
  addresses: Address[];
}

/** The newest quotation, with earlier versions folded away. */
export function QuotationPanel({ quotations, awaitingReply, reference, addresses }: QuotationPanelProps) {
  const [latest, ...earlier] = quotations;

  if (!latest) {
    return (
      <Panel title="Quotation">
        <p className="text-sm text-text-muted">No quotation yet. You will be notified when it is ready.</p>
      </Panel>
    );
  }

  return (
    <Panel title="Quotation" description={`Version ${latest.version} · ${QUOTATION_STATUS_LABELS[latest.status]}`}>
      <div className="space-y-4">
        <p className="max-w-[70ch] text-sm">{latest.description}</p>
        {latest.customerNote && <p className="max-w-[70ch] text-sm text-text-muted">{latest.customerNote}</p>}
        <SummaryList rows={amountRows(latest)} />
        <p className="text-sm text-text-muted">
          {latest.sentAt && `Sent ${formatDate(latest.sentAt)}`}
          {latest.status === 'accepted' && latest.respondedAt
            ? ` · Accepted ${formatDate(latest.respondedAt)}`
            : latest.validUntil &&
              ` · ${latest.status === 'expired' ? 'Expired' : 'Valid until'} ${formatDate(latest.validUntil)}`}
        </p>
        {awaitingReply && latest.status === 'sent' && (
          <QuotationActions reference={reference} version={latest.version} total={formatInr(quotationTotal(latest))} addresses={addresses} />
        )}
        {earlier.length > 0 && (
          <details className="border-t border-border pt-2">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand">
              Earlier versions ({earlier.length})
            </summary>
            <ul className="mt-2 space-y-2 text-sm">
              {earlier.map((quotation) => (
                <li key={quotation.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    Version {quotation.version}
                    <span className="text-text-muted"> · {QUOTATION_STATUS_LABELS[quotation.status]}</span>
                  </span>
                  <span>{formatInr(quotationTotal(quotation))}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Panel>
  );
}
