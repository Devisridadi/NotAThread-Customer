import type { CustomOrder, QuotationVersion } from '@nat/contracts/entities';
import type { CustomOrderStatus, QuotationStatus } from '@nat/contracts/enums';
import type { BadgeTone } from '@/shared/ui/status-badge';

export const REQUEST_STATUS: Record<CustomOrderStatus, { label: string; tone: BadgeTone; explanation: string }> = {
  submitted: { label: 'Submitted', tone: 'info', explanation: 'We have your request and will review it.' },
  under_review: {
    label: 'Under review',
    tone: 'info',
    explanation: 'We are reviewing your request and preparing a quotation.',
  },
  quoted: { label: 'Quotation ready', tone: 'warning', explanation: 'Please accept or reject the quotation below.' },
  accepted: { label: 'Accepted', tone: 'success', explanation: 'You accepted the quotation. Follow the progress below.' },
  rejected: { label: 'Quotation rejected', tone: 'danger', explanation: 'You rejected the quotation. Send a message if you want changes.' },
  expired: {
    label: 'Quotation expired',
    tone: 'neutral',
    explanation: 'The quotation ran out of time. Send a message if you would like a new one.',
  },
  withdrawn: { label: 'Withdrawn', tone: 'neutral', explanation: 'You withdrew this request.' },
};

export const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
  draft: 'Draft',
  sent: 'Waiting for your reply',
  accepted: 'Accepted',
  rejected: 'Rejected',
  expired: 'Expired',
  superseded: 'Replaced by a newer version',
};

export const KIND_LABELS: Record<CustomOrder['kind'], string> = { custom: 'Custom', bulk: 'Bulk' };

export function quotationTotal(quotation: QuotationVersion): number {
  return quotation.amountPaise - quotation.discountPaise;
}

/** Customers may withdraw before accepting (D15). The API checks this again. */
export function canWithdraw(status: CustomOrderStatus): boolean {
  return status === 'submitted' || status === 'under_review' || status === 'quoted';
}
