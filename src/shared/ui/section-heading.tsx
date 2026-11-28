import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import { BrandStar } from './brand-star';
import { SERIF } from './theme';

interface SectionHeadingProps {
  /** Id of the h2, for the section's `aria-labelledby`. */
  id: string;
  heading: Heading;
  /** Centred headings carry the brand star. */
  centred?: boolean;
  large?: boolean;
  className?: string;
}

export function SectionHeading({ id, heading, centred = false, large = false, className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex flex-col gap-3 ${centred ? 'items-center text-center' : 'items-start'} ${className}`}>
      {centred && <BrandStar className="h-10 w-9 text-hero-peach" />}
      <p className="text-xs font-medium uppercase tracking-[0.28em] text-hero-lavender">{heading.eyebrow}</p>
      <h2
        id={id}
        className={`${SERIF} text-balance leading-[1.05] ${
          large ? 'text-[clamp(2.75rem,min(6vw,11vh),5.25rem)]' : 'text-[clamp(2.5rem,min(4.8vw,9vh),4.25rem)]'
        }`}
      >
        {heading.title}
      </h2>
      {heading.intro && <p className="max-w-xl leading-relaxed text-hero-sand/80">{heading.intro}</p>}
    </div>
  );
}
