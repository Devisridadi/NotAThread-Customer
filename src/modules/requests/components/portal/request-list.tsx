'use client';

import type { CustomOrder, FileRef, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Brush, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { isCutout } from '@/shared/lib/photos';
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

/** The customer's custom and bulk requests as simple cards, newest first, with filters. */
export function RequestList({ requests, deliveredRefs, pictures }: RequestListProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const active = FILTERS.find((entry) => entry.key === filter) ?? FILTERS[0];
  const shown = requests
    .filter((request) => active.matches(request, deliveredRefs))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // A picture used by one of the first cards loads at once wherever it is used.
  const early = new Set(shown.slice(0, 3).map((request) => pictures[request.id]?.image.url));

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
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
          {shown.map((request) => (
            <li key={request.id} className="grid">
              <RequestCard
                request={request}
                delivered={deliveredRefs.includes(request.ref)}
                picture={pictures[request.id] ?? null}
                eager={early.has(pictures[request.id]?.image.url ?? '')}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface RequestCardProps {
  request: CustomOrder;
  delivered: boolean;
  picture: RequestPicture | null;
  /** Load the picture at once: for cards on screen at first paint. */
  eager: boolean;
}

function RequestCard({ request, delivered, picture, eager }: RequestCardProps) {
  const status = delivered ? { label: 'Delivered', tone: 'success' as const } : REQUEST_STATUS[request.status];
  const quotation = request.latestQuotation;
  // The quoted amount, while it still counts.
  const price =
    quotation && (request.status === 'quoted' || request.status === 'accepted')
      ? formatInr(quotationTotal(quotation))
      : null;
  const image = picture?.image ?? null;

  return (
    <Link
      href={routes.customOrders.detail(request.ref)}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-brand"
    >
      <span className="relative block aspect-[4/3] border-b border-border">
        {image ? (
          <span className={`absolute ${isCutout(image) ? 'inset-[10%]' : 'inset-3 overflow-hidden rounded-2xl'}`}>
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw"
              loading={eager ? 'eager' : undefined}
              // The customer's own photo is private and has a short-lived address of its own.
              unoptimized={picture?.note === null}
              className={isCutout(image) ? 'object-contain' : 'object-cover'}
            />
          </span>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-text-muted">
            <Brush aria-hidden="true" className="size-8" />
            No picture yet
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col items-start gap-1.5 p-5">
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        <span className="font-semibold">
          {request.ref} <span className="font-normal text-text-muted">· {KIND_LABELS[request.kind]}</span>
        </span>
        <span className="line-clamp-2 text-sm text-text-muted">{request.description}</span>
        <span className="text-sm text-text-muted">
          Quantity {request.quantity} · {formatDate(request.createdAt)}
        </span>
        {price && <span className="text-lg font-semibold">{price}</span>}
        {picture?.note && <span className="text-xs text-text-muted">{picture.note}</span>}
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-brand">
          {request.status === 'quoted' && !delivered ? 'Reply to quotation' : 'View request'}
          <ChevronRight aria-hidden="true" className="size-4" />
        </span>
      </span>
    </Link>
  );
}
