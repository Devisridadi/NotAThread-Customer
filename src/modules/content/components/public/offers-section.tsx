import type { Offer, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { formatDate } from '@/shared/lib/format';
import { GLASS_PANEL, SERIF, SHELL } from '@/shared/ui/theme';

function Terms({ offer }: { offer: Offer }) {
  return (
    <>
      {offer.code && (
        <p className="text-sm">
          Code{' '}
          <span className="ml-2 inline-block border border-dashed border-hero-peach px-4 py-2 font-semibold tracking-[0.14em] text-hero-peach">
            {offer.code}
          </span>
        </p>
      )}
      {offer.endsAt && <p className="text-xs text-hero-sand/90">Valid until {formatDate(offer.endsAt)}</p>}
    </>
  );
}

interface OffersSectionProps {
  offers: Offer[];
  heading: Heading;
  accent: FileRef;
}

/* Matching glass cards with a rose-gold edge. */
const GLASS = `relative flex min-h-72 flex-col items-start justify-center gap-4 overflow-hidden p-6 sm:p-11 ${GLASS_PANEL}`;

/** The first offer carries the accent picture; the cards are otherwise the same. */
export function OffersSection({ offers, heading, accent }: OffersSectionProps) {
  const [first, ...rest] = offers;
  if (!first) return null;

  return (
    <section id="offers" aria-labelledby="offers-title" className="py-[clamp(3.5rem,9vh,5rem)]">
      <div className={SHELL}>
        <h2 id="offers-title" className={`${SERIF} flex flex-wrap items-baseline gap-x-4 text-[clamp(2.25rem,min(4vw,8vh),3.5rem)]`}>
          {heading.title}
          <span className="font-sans text-xs uppercase tracking-[0.2em] text-hero-peach">{heading.eyebrow}</span>
        </h2>
        <div className={`mt-10 grid gap-6 ${rest.length > 0 ? 'lg:grid-cols-2' : ''}`}>
          <article className={GLASS}>
            <Image
              src={accent.url}
              alt=""
              width={accent.width ?? 591}
              height={accent.height ?? 474}
              sizes="19rem"
              className="absolute right-5 top-6 h-auto w-48 max-w-[34%] max-sm:bottom-6 max-sm:top-auto max-sm:max-w-[28%]"
            />
            <h3 className={`${SERIF} relative text-[clamp(2.25rem,4vw,2.875rem)] leading-tight sm:max-w-[62%]`}>{first.title}</h3>
            <p className="relative leading-relaxed text-hero-sand/90 sm:max-w-[62%]">{first.description}</p>
            <div className="relative space-y-3">
              <Terms offer={first} />
            </div>
          </article>
          {rest.map((offer) => (
            <article key={offer.id} className={GLASS}>
              <h3 className={`${SERIF} text-[clamp(2.25rem,4vw,2.875rem)] leading-tight`}>{offer.title}</h3>
              <p className="leading-relaxed text-hero-sand/90">{offer.description}</p>
              <div className="space-y-3">
                <Terms offer={offer} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
