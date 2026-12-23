import type { BulkContent, CustomiseContent, SectionHeading as Heading, SiteSettings } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { BrandStar } from '@/shared/ui/brand-star';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { BUTTON_SAND, GLASS_PANEL, PANEL_STAR, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';
import { WhatsAppIcon } from '@/shared/ui/whatsapp-icon';

const BULK_STEPS = ['Tell us the occasion, quantity and date', 'We send you a bulk price', 'Accept it, and we start making'];

/** The example work the admin picks: a tall picture, a round one and a floating piece. */
function CustomPictures({ images, accent }: { images: FileRef[]; accent: FileRef }) {
  const [tall, round] = images;
  return (
    <>
      <PhotoFrame image={tall ?? null} sizes="12rem" decorative className="h-full w-[32%] rounded-md" />
      <PhotoFrame
        image={round ?? null}
        sizes="12rem"
        decorative
        className="aspect-square h-full rounded-full border-4 border-hero-black shadow-[0_0_34px_color-mix(in_srgb,var(--color-hero-lavender)_50%,transparent)]"
      />
      <Image src={accent.url} alt="" width={accent.width ?? 591} height={accent.height ?? 474} sizes="12rem" className="h-auto max-h-full w-[28%] object-contain" />
    </>
  );
}

/** Several pieces in a row, for orders of many. */
function BulkPictures({ pieces }: { pieces: FileRef[] }) {
  return pieces.slice(0, 4).map((piece) => (
    <Image key={piece.id} src={piece.url} alt="" width={piece.width ?? 660} height={piece.height ?? 450} sizes="10rem" className="h-auto max-h-full w-[23%] object-contain" />
  ));
}

interface WayProps {
  id: string;
  heading: Heading;
  pictures: ReactNode;
  question: string;
  /** Each choice opens WhatsApp with the message already written. */
  choices: string[];
  choiceHref: (choice: string) => string;
  steps: string[];
  cta: { label: string; href: string };
}

/** One way to order. Its rows line up with the card beside it (subgrid), so both read across. */
function Way({ id, heading, pictures, question, choices, choiceHref, steps, cta }: WayProps) {
  return (
    <article
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative flex scroll-mt-20 flex-col gap-6 p-6 md:row-span-5 md:grid md:grid-rows-subgrid lg:p-9 ${GLASS_PANEL}`}
    >
      <BrandStar className={PANEL_STAR} />
      <div aria-hidden="true" className="flex h-28 items-center justify-around gap-2 lg:h-40">
        {pictures}
      </div>
      <div className="flex flex-col gap-2.5">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-hero-peach">{heading.eyebrow}</p>
        <h2 id={`${id}-title`} className={`${SERIF} text-balance text-4xl leading-tight lg:text-5xl`}>
          {heading.title}
        </h2>
        {heading.intro && <p className="leading-relaxed text-hero-sand/90">{heading.intro}</p>}
      </div>
      <div>
        <p id={`${id}-choices`} className="text-sm font-semibold">
          {question}
        </p>
        <ul aria-labelledby={`${id}-choices`} className="mt-3 flex flex-wrap gap-2">
          {choices.map((choice) => (
            <li key={choice}>
              <a
                href={choiceHref(choice)}
                className="inline-flex min-h-11 items-center rounded-full border border-hero-sand/40 px-4 text-sm transition-colors hover:border-hero-peach hover:bg-hero-plum/55 hover:text-hero-peach"
              >
                {choice}
              </a>
            </li>
          ))}
        </ul>
      </div>
      {/* Three rows, so five steps take two columns. Phones keep to the choices and the button. */}
      <ol className="grid grid-flow-col grid-rows-3 content-start justify-start gap-x-8 gap-y-2.5 text-sm max-md:hidden">
        {steps.map((step, index) => (
          <li key={step} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border border-hero-peach/60 bg-hero-black ${SERIF} text-base`}
            >
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <a href={cta.href} className={`${BUTTON_SAND} w-full self-end`}>
        <WhatsAppIcon className="size-5" />
        {cta.label}
      </a>
    </article>
  );
}

interface OrderWaysSectionProps {
  custom: CustomiseContent;
  customHeading: Heading;
  bulk: BulkContent;
  bulkHeading: Heading;
  /** Transparent cut-outs of the studio's pieces, for the bulk card. */
  pieces: FileRef[];
  settings: SiteSettings;
}

/** Custom and bulk orders side by side; on phones one below the other. Both go to WhatsApp. */
export function OrderWaysSection({ custom, customHeading, bulk, bulkHeading, pieces, settings }: OrderWaysSectionProps) {
  const chat = (message: string) => whatsappLink(settings.whatsappE164, message);
  return (
    <section id="custom" aria-label="Custom and bulk orders" className={`relative overflow-clip ${SECTION_SPACE}`}>
      <div className={`grid gap-8 md:grid-cols-2 md:gap-x-6 md:gap-y-0 lg:gap-x-10 ${SHELL}`}>
        <Way
          id="custom-order"
          heading={customHeading}
          pictures={<CustomPictures images={custom.images} accent={custom.accent} />}
          question="What shall we make? Tap one to start"
          choices={custom.steps[0]?.examples ?? []}
          choiceHref={(choice) => chat(`Hi Not a Thread, I would like to order a custom piece.\nWhat to make: ${choice}\nSize and colours:\nNeeded by:`)}
          steps={custom.steps.map((step) => step.label)}
          cta={{ label: custom.cta.label, href: chat('Hi Not a Thread, I would like to order a custom piece.\nWhat to make:\nSize and colours:\nNeeded by:') }}
        />
        <Way
          id="bulk"
          heading={bulkHeading}
          pictures={<BulkPictures pieces={pieces} />}
          question="Who is ordering? Tap one to start"
          choices={bulk.audiences}
          choiceHref={(choice) => chat(`Hi Not a Thread, I would like to place a bulk order (${choice}).\nPieces:\nQuantity:\nNeeded by:`)}
          steps={BULK_STEPS}
          cta={{ label: bulk.cta.label, href: chat('Hi Not a Thread, I would like to place a bulk order.\nPieces:\nQuantity:\nNeeded by:') }}
        />
      </div>
    </section>
  );
}
