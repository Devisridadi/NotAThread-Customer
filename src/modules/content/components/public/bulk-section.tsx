import type { BulkContent, SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { BrandStar } from '@/shared/ui/brand-star';
import { SectionHeading } from '@/shared/ui/section-heading';
import { BUTTON_SAND, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

/** Where each piece rests on the rings. */
const SPOTS = [
  'left-[4%] top-[13%] w-[36%]',
  'left-[7%] bottom-[9%] w-[34%]',
  'right-[5%] top-[7%] w-[33%]',
  'right-[1%] bottom-[16%] w-[38%]',
];

/*
 * Many pieces around one star, turning slowly like the hero's orbits. The whole system turns and
 * each piece turns back by the same amount, so the pieces travel round but stay upright. Both are
 * transform animations, which the browser runs off the main thread; reduced motion stops them.
 */
const TURN = 'animate-[orbit-turn_120s_linear_infinite]';
const UPRIGHT = 'animate-[orbit-turn_120s_linear_infinite_reverse]';

function PieceOrbit({ pieces }: { pieces: FileRef[] }) {
  return (
    <div aria-hidden="true" className="relative mx-auto hidden aspect-square w-full max-w-[34rem] lg:block">
      <div className={`absolute inset-0 ${TURN}`}>
        <svg viewBox="0 0 400 400" fill="none" className="absolute inset-0 size-full overflow-visible text-hero-peach">
          <ellipse cx="200" cy="200" rx="196" ry="132" transform="rotate(-16 200 200)" stroke="currentColor" strokeOpacity="0.45" />
          <ellipse cx="200" cy="200" rx="150" ry="62" transform="rotate(22 200 200)" stroke="currentColor" strokeOpacity="0.3" />
        </svg>
        {pieces.slice(0, SPOTS.length).map((piece, index) => (
          <Image
            key={piece.id}
            src={piece.url}
            alt=""
            width={piece.width ?? 660}
            height={piece.height ?? 450}
            sizes="13rem"
            className={`absolute h-auto ${SPOTS[index]} ${UPRIGHT}`}
          />
        ))}
      </div>
      <BrandStar className="absolute left-1/2 top-1/2 h-16 w-[3.7rem] -translate-x-1/2 -translate-y-1/2 text-hero-peach" />
    </div>
  );
}

interface BulkSectionProps {
  content: BulkContent;
  heading: Heading;
  /** Transparent cut-outs that rest on the orbit. */
  pieces: FileRef[];
}

export function BulkSection({ content, heading, pieces }: BulkSectionProps) {
  return (
    <section id="bulk" aria-labelledby="bulk-title" className={`relative overflow-clip ${SECTION_SPACE}`}>
      <div className={`grid items-center gap-14 lg:grid-cols-2 ${SHELL}`}>
        <PieceOrbit pieces={pieces} />
        <div className="flex w-full max-w-xl flex-col items-start gap-6 lg:justify-self-end">
          <SectionHeading id="bulk-title" heading={heading} />
          <ul className={`${SERIF} w-full divide-y divide-hero-lavender/40 text-2xl`}>
            {content.audiences.map((audience) => (
              <li
                key={audience}
                className="-mx-3 rounded-md px-3 py-3 transition-colors duration-300 hover:bg-hero-plum/55 hover:text-hero-peach"
              >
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
