'use client';

import type { CustomOrder } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { FilterTabs } from '@/shared/ui/filter-tabs';
import { StatusBadge } from '@/shared/ui/status-badge';
import { KIND_LABELS, quotationTotal, REQUEST_STATUS } from '../request-labels';

/** `done` holds the references of requests whose order has been delivered. */
const FILTERS = [
  { key: 'all', label: 'All', matches: () => true },
  { key: 'reply', label: 'Needs your reply', matches: (r: CustomOrder) => r.status === 'quoted' },
  {
    key: 'open',
    label: 'In progress',
    matches: (r: CustomOrder, done: string[]) =>
      ['submitted', 'under_review', 'accepted'].includes(r.status) && !done.includes(r.ref),
  },
  {
    key: 'closed',
    label: 'Closed',
    matches: (r: CustomOrder, done: string[]) =>
      ['rejected', 'expired', 'withdrawn'].includes(r.status) || done.includes(r.ref),
  },
] as const;

type Filter = (typeof FILTERS)[number]['key'];

interface RequestListProps {
  requests: CustomOrder[];
  deliveredRefs: string[];
}

export function RequestList({ requests, deliveredRefs }: RequestListProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const active = FILTERS.find((entry) => entry.key === filter) ?? FILTERS[0];
  const shown = requests.filter((request) => active.matches(request, deliveredRefs));

  return (
    <div className="space-y-4">
      <FilterTabs label="Show requests" options={FILTERS} value={filter} onChange={setFilter} />
      <p role="status" className="sr-only">
        {shown.length === 1 ? '1 request shown' : `${shown.length} requests shown`}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          icon={<Brush className="size-6" />}
          title={filter === 'all' ? 'No requests yet' : 'Nothing here'}
          description="Your custom and bulk requests appear here."
          action={
            <Link href={routes.customOrders.new()} className={buttonClass()}>
              Start a custom order
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))] gap-3">
          {shown.map((request) => {
            const status = deliveredRefs.includes(request.ref)
              ? { label: 'Delivered', tone: 'success' as const }
              : REQUEST_STATUS[request.status];
            const quotation = request.latestQuotation;
            return (
              <li key={request.id} className="grid">
                <Link
                  href={routes.customOrders.detail(request.ref)}
                  className="flex items-center gap-4 rounded-3xl border border-border bg-surface p-4 transition hover:border-brand hover:shadow-lg sm:p-5"
                >
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    <span className="font-semibold">
                      {request.ref}{' '}
                      <span className="font-normal text-text-muted">· {KIND_LABELS[request.kind]}</span>
                    </span>
                    <span className="line-clamp-2 text-sm text-text-muted">{request.description}</span>
                    <span className="text-sm text-text-muted">
                      Quantity {request.quantity} · {formatDate(request.createdAt)}
                      {quotation && (request.status === 'quoted' || request.status === 'accepted') && (
                        <>
                          {' '}
                          · <span className="font-semibold text-text">{formatInr(quotationTotal(quotation))}</span>
                        </>
                      )}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
