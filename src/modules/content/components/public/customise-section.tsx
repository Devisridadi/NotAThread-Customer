import type { CustomiseContent, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import Image from 'next/image';
import { GalaxyBackdrop } from '@/shared/ui/galaxy-backdrop';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { SectionHeading } from '@/shared/ui/section-heading';
import { SECTION_SPACE, SHELL } from '@/shared/ui/theme';
import { CustomiseStepper } from './customise-stepper';

function Examples({ images, accent }: { images: FileRef[]; accent: FileRef }) {
  const [portrait, round] = images;
  return (
    <div className="relative mx-auto aspect-[5/6] w-full max-w-md self-center lg:max-w-none">
      <PhotoFrame
        image={portrait ?? null}
        sizes="(min-width: 1024px) 30rem, 80vw"
        className="absolute! left-0 top-0 h-3/4 w-[68%] rounded-b-md rounded-t-full border border-hero-peach/50"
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

interface CustomiseSectionProps {
  content: CustomiseContent;
  heading: Heading;
  backdrop: FileRef;
}

export function CustomiseSection({ content, heading, backdrop }: CustomiseSectionProps) {
  return (
    <section id="custom" aria-labelledby="custom-title" className={`relative overflow-clip border-t border-hero-peach/25 ${SECTION_SPACE}`}>
      <div aria-hidden="true" className="absolute inset-0">
        <GalaxyBackdrop image={backdrop} className="opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-hero-black via-transparent to-hero-black" />
      </div>
      <div className={`relative ${SHELL}`}>
        <SectionHeading id="custom-title" heading={heading} centred large />
        <CustomiseStepper
          steps={content.steps}
          cta={content.cta}
          examples={<Examples images={content.images} accent={content.accent} />}
        />
      </div>
    </section>
  );
}
