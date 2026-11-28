import type { BulkContent, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { GalaxyBackdrop } from '@/shared/ui/galaxy-backdrop';
import { SectionHeading } from '@/shared/ui/section-heading';
import { BUTTON_SAND, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

interface BulkSectionProps {
  content: BulkContent;
  heading: Heading;
  backdrop: FileRef;
}

export function BulkSection({ content, heading, backdrop }: BulkSectionProps) {
  return (
    <section id="bulk" aria-labelledby="bulk-title" className={`relative overflow-clip border-t border-hero-peach/25 ${SECTION_SPACE}`}>
      <div aria-hidden="true" className="absolute inset-0">
        {/* Anchored bottom left, where the planet is. */}
        <GalaxyBackdrop image={backdrop} className="object-left-bottom" />
        <div className="absolute inset-0 bg-hero-black/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-hero-black/30 lg:via-hero-black/90 lg:to-hero-black/95" />
      </div>
      <div className={`relative flex justify-end ${SHELL}`}>
        <div className="flex w-full max-w-xl flex-col items-start gap-6">
          <SectionHeading id="bulk-title" heading={heading} />
          <ul className={`${SERIF} w-full divide-y divide-hero-lavender/40 text-2xl`}>
            {content.audiences.map((audience) => (
              <li key={audience} className="py-3">
                {audience}
              </li>
            ))}
          </ul>
          <Link href={content.cta.href} className={BUTTON_SAND}>
            {content.cta.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
