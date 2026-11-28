import type { Offer } from '@nat/contracts/content/landing';
import { formatDate } from '@/shared/lib/format';
import { Section } from '@/shared/ui/section';

export function OffersSection({ offers }: { offers: Offer[] }) {
  if (offers.length === 0) return null;

  return (
    <Section id="offers" eyebrow="Sample offers" title="Current offers">
      <ul className="grid gap-5 md:grid-cols-2">
        {offers.map((offer) => (
          <li key={offer.id} className="rounded-3xl border-2 border-dashed border-accent bg-surface p-7">
            <h3 className="text-2xl font-semibold text-brand">{offer.title}</h3>
            <p className="mt-2 text-sm text-text-muted">{offer.description}</p>
            {offer.code && (
              <p className="mt-4 text-sm">
                Code{' '}
                <span className="rounded-full bg-surface-muted px-3 py-1 font-semibold tracking-wider">{offer.code}</span>
              </p>
            )}
            {offer.endsAt && <p className="mt-3 text-xs text-text-muted">Valid until {formatDate(offer.endsAt)}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
