import type { CustomiseContent, SectionHeading as Heading, SiteSettings } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { BrandStar } from '@/shared/ui/brand-star';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { SectionHeading } from '@/shared/ui/section-heading';
import { BUTTON_SAND, GLASS_PANEL, PANEL_STAR, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';
import { WhatsAppIcon } from '@/shared/ui/whatsapp-icon';
import { CustomiseStepper } from './customise-stepper';

function Examples({ images, accent }: { images: FileRef[]; accent: FileRef }) {
  const [portrait, round] = images;
  return (
    <div className="relative mx-auto aspect-[5/6] w-full max-w-md self-center lg:max-w-none">
      <PhotoFrame
        image={portrait ?? null}
        sizes="(min-width: 1024px) 30rem, 80vw"
        // Up and to the left, clear of the round picture.
        cutoutClassName="pb-[30%] pr-[24%]"
        className="absolute! left-0 top-0 h-3/4 w-[68%]"
      />
      <PhotoFrame
        image={round ?? null}
        sizes="(min-width: 1024px) 24rem, 60vw"
        className="absolute! bottom-0 right-0 aspect-square w-[62%] rounded-full border-8 border-hero-black shadow-[0_0_50px_color-mix(in_srgb,var(--color-hero-lavender)_50%,transparent)]"
      />
      <Image
        src={accent.url}
        alt=""
        width={accent.width ?? 591}
        height={accent.height ?? 474}
        sizes="10rem"
        className="absolute right-[2%] top-[4%] h-auto w-[30%]"
      />
    </div>
  );
}

/** Phones get one short card instead of the steps: message the shop. */
function PhoneCard({ heading, whatsapp }: { heading: Heading; whatsapp: string | null }) {
  const chat = whatsappLink(whatsapp, 'Hi Not a Thread, I would like to order a custom piece. My idea is: ');
  return (
    <div className={`relative flex flex-col items-center gap-4 p-6 text-center md:hidden ${GLASS_PANEL}`}>
      <BrandStar className={PANEL_STAR} />
      <p className="text-xs font-medium uppercase tracking-[0.28em] text-hero-peach">{heading.eyebrow}</p>
      <h2 className={`${SERIF} text-balance text-4xl leading-tight`}>{heading.title}</h2>
      <p className="leading-relaxed text-hero-sand/90">Tell us your idea on WhatsApp and we will send you a price.</p>
      <div className="mt-2 flex w-full flex-col gap-3">
        <a href={chat} className={BUTTON_SAND}>
          <WhatsAppIcon className="size-5" />
          WhatsApp us
        </a>
      </div>
    </div>
  );
}

interface CustomiseSectionProps {
  content: CustomiseContent;
  heading: Heading;
  settings: SiteSettings;
}

export function CustomiseSection({ content, heading, settings }: CustomiseSectionProps) {
  return (
    <section id="custom" aria-labelledby="custom-title" className={`relative overflow-clip ${SECTION_SPACE}`}>
      <div className={`relative ${SHELL}`}>
        <PhoneCard heading={heading} whatsapp={settings.whatsappE164} />
        <div className="max-md:hidden">
          <SectionHeading id="custom-title" heading={heading} centred large />
          <CustomiseStepper
            steps={content.steps}
            cta={content.cta}
            examples={<Examples images={content.images} accent={content.accent} />}
          />
        </div>
      </div>
    </section>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 3 ---
// import { routes } from '@nat/contracts/routes';
// import { ArrowRight } from 'lucide-react';

// --- was at line 6 ---
// import Link from 'next/link';

// --- was at line 10 ---
// import { BUTTON_LINE, BUTTON_SAND, GLASS_PANEL, PANEL_STAR, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

// --- was at line 42 ---
// /** Phones get one short card instead of the steps: message the shop, or sign in and ask for a quote. */
// function PhoneCard({ heading, signInHref, whatsapp }: { heading: Heading; signInHref: string; whatsapp: string | null }) {
//   // Until the shop's number is saved in the admin settings, the button leads to the contact page.
//   const chat = whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, '')}` : routes.contact();

// --- was at line 51 ---
//       <p className="leading-relaxed text-hero-sand/90">Tell us your idea on WhatsApp, or sign in to request a quote.</p>

// --- was at line 57 ---
//         <Link href={signInHref} className={BUTTON_LINE}>
//           Sign in to customise
//           <ArrowRight aria-hidden="true" className="size-4" />
//         </Link>

// --- was at line 76 ---
//         <PhoneCard heading={heading} signInHref={content.cta.href} whatsapp={settings.whatsappE164} />
