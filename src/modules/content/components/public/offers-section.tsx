import type { Offer, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { formatDate } from '@/shared/lib/format';
import { SERIF, SHELL } from '@/shared/ui/theme';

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
      {offer.endsAt && <p className="text-xs text-hero-lavender">Valid until {formatDate(offer.endsAt)}</p>}
    </>
  );
}

interface OffersSectionProps {
  offers: Offer[];
  heading: Heading;
  accent: FileRef;
}

/** The first offer is the large one; the rest are listed beside it. */
export function OffersSection({ offers, heading, accent }: OffersSectionProps) {
  const [first, ...rest] = offers;
  if (!first) return null;

  return (
    <section id="offers" aria-labelledby="offers-title" className="border-t border-hero-peach/25 bg-hero-plum py-[clamp(3.5rem,9vh,5rem)]">
      <div className={SHELL}>
        <h2 id="offers-title" className={`${SERIF} flex flex-wrap items-baseline gap-x-4 text-[clamp(2.25rem,min(4vw,8vh),3.5rem)]`}>
          {heading.title}
          <span className="font-sans text-xs uppercase tracking-[0.2em] text-hero-lavender">{heading.eyebrow}</span>
        </h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <article className={`relative flex min-h-72 flex-col items-start justify-center gap-4 overflow-hidden rounded-md border border-hero-peach/50 bg-hero-black p-6 sm:p-11 ${rest.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            <Image
              src={accent.url}
              alt=""
              width={accent.width ?? 591}
              height={accent.height ?? 474}
              sizes="19rem"
              className="absolute -right-8 top-4 h-auto w-72 max-w-[46%] max-sm:opacity-35"
            />
            <svg aria-hidden="true" viewBox="0 0 800 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full text-hero-peach">
              <ellipse cx="660" cy="150" rx="250" ry="70" transform="rotate(-14 660 150)" fill="none" stroke="currentColor" strokeOpacity="0.4" vectorEffect="non-scaling-stroke" />
            </svg>
            <h3 className={`${SERIF} relative text-[clamp(2.25rem,4vw,2.875rem)] leading-tight sm:max-w-[56%]`}>{first.title}</h3>
            <p className="relative leading-relaxed text-hero-sand/80 sm:max-w-[52%]">{first.description}</p>
            <div className="relative space-y-3">
              <Terms offer={first} />
            </div>
          </article>
          {rest.length > 0 && (
            <ul className="flex flex-col justify-between gap-6">
              {rest.map((offer) => (
                <li key={offer.id} className="flex flex-1 flex-col justify-center gap-3 border-t border-hero-lavender/55 py-6">
                  <h3 className={`${SERIF} text-3xl`}>{offer.title}</h3>
                  <p className="text-sm leading-relaxed text-hero-sand/75">{offer.description}</p>
                  <Terms offer={offer} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
