'use client';

import type { CustomOrder, FileRef, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { isCutout } from '@/shared/lib/photos';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { FerrisWheelGallery } from '@/shared/ui/ferris-wheel-gallery';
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

/** More than this would crowd the wheel. Older requests stay in the list. */
const WHEEL_LIMIT = 8;

const VIEWS = [
  { key: 'wheel', label: 'Wheel' },
  { key: 'list', label: 'List' },
] as const;

/** A picture for a request, and what to say about it when it is not the customer's own. */
export interface RequestPicture {
  image: FileRef;
  note: string | null;
}

interface RequestListProps {
  requests: CustomOrder[];
  deliveredRefs: string[];
  /** By request id. */
  pictures: Record<Uuid, RequestPicture>;
}

export function RequestList({ requests, deliveredRefs, pictures }: RequestListProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [view, setView] = useState<(typeof VIEWS)[number]['key']>('wheel');
  const active = FILTERS.find((entry) => entry.key === filter) ?? FILTERS[0];
  const shown = requests.filter((request) => active.matches(request, deliveredRefs));
  const statusOf = (request: CustomOrder) =>
    deliveredRefs.includes(request.ref)
      ? { label: 'Delivered', tone: 'success' as const }
      : REQUEST_STATUS[request.status];
  /** The quoted amount, while it still counts. */
  const priceOf = ({ latestQuotation: quotation, status }: CustomOrder) =>
    quotation && (status === 'quoted' || status === 'accepted') ? formatInr(quotationTotal(quotation)) : null;
  const latest = [...shown].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, WHEEL_LIMIT);
  /** True after leaving the wheel through the "see all" button, which then disappears. */
  const focusList = useRef(false);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (view !== 'list' || !focusList.current) return;
    focusList.current = false;
    listRef.current?.querySelector('a')?.focus();
  }, [view]);
  const wheelItems = latest.map((request) => {
    const status = statusOf(request);
    const picture = pictures[request.id];
    const price = priceOf(request);
    return {
      id: request.id,
      title: request.ref,
      src: picture?.image.url,
      contain: picture ? isCutout(picture.image) : false,
      alt: picture?.image.alt ?? '',
      badge: <StatusBadge tone={status.tone}>{status.label}</StatusBadge>,
      meta: [
        KIND_LABELS[request.kind],
        `Quantity ${request.quantity}`,
        formatDate(request.createdAt),
        ...(price ? [price] : []),
      ].join(' · '),
      description: request.description,
      note: picture?.note ?? (picture ? undefined : 'No picture yet.'),
      href: routes.customOrders.detail(request.ref),
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between gap-3">
        <FilterTabs label="Show requests" options={FILTERS} value={filter} onChange={setFilter} />
        <FilterTabs label="View requests as" options={VIEWS} value={view} onChange={setView} />
      </div>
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
      ) : view === 'wheel' ? (
        <>
          {shown.length > latest.length && (
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-text-muted">
              The wheel shows the latest {latest.length} of {shown.length} requests.
              <button
                type="button"
                onClick={() => {
                  focusList.current = true;
                  setView('list');
                }}
                className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
              >
                See all in the list
              </button>
            </p>
          )}
          {/* A new key starts the wheel afresh for a new set of requests. */}
          <FerrisWheelGallery
            key={filter}
            items={wheelItems}
            noun="request"
            plural="requests"
            linkLabel="View request"
            aria-label="Your requests on a wheel"
            interval={4000}
            autoplay
          />
        </>
      ) : (
        <ul ref={listRef} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))] gap-3">
          {shown.map((request) => {
            const status = statusOf(request);
            const price = priceOf(request);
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
                      {price && (
                        <>
                          {' '}
                          · <span className="font-semibold text-text">{price}</span>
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
