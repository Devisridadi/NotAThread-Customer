import type { Offer } from '@nat/contracts/content/landing';
import { Tag } from 'lucide-react';
import { formatDate } from '@/shared/lib/format';

/** Offers the admin chose to show to signed-in customers. */
export function HomeOffers({ offers }: { offers: Offer[] }) {
  if (offers.length === 0) return null;

  return (
    <section aria-labelledby="home-offers-title">
      <h2 id="home-offers-title" className="mb-4 text-3xl font-semibold text-brand">
        Offers for you
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-4">
        {offers.map((offer) => (
          <li key={offer.id} className="flex gap-4 rounded-3xl border border-dashed border-accent bg-surface p-5">
            <Tag aria-hidden="true" className="mt-1 size-5 shrink-0 text-brand" />
            <div className="min-w-0">
              <h3 className="text-xl font-semibold text-brand">{offer.title}</h3>
              <p className="mt-1 max-w-[70ch] text-sm text-text-muted">{offer.description}</p>
              {offer.code && (
                <p className="mt-3 text-sm">
                  Code{' '}
                  <strong className="rounded-full bg-surface-muted px-3 py-1 tracking-wider">{offer.code}</strong>
                </p>
              )}
              {offer.endsAt && <p className="mt-2 text-xs text-text-muted">Ends {formatDate(offer.endsAt)}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
