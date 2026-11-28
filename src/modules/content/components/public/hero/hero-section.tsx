import type { LandingHeroContent } from '@nat/contracts/content/landing';
import type { Collection } from '@nat/contracts/entities';
import { ChevronDown } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';
import { ButtonLink } from '@/shared/ui/button-link';
import { HeroBackdrop } from './hero-backdrop';
import { HeroStage } from './hero-stage';
import type { OrbitItem } from './orbit-layout';

interface HeroSectionProps {
  content: LandingHeroContent;
  /** Visible collections in display order. Those with a cut-out travel around the logo. */
  collections: Collection[];
}

/* Fades and lifts the brand block as the page scrolls away. `--hero-exit` is set by HeroStage. */
const EXIT = '[opacity:calc(1-var(--hero-exit,0)*1.15)] [translate:0_calc(var(--hero-exit,0)*-3rem)]';

export function HeroSection({ content, collections }: HeroSectionProps) {
  const items = collections.flatMap((collection): OrbitItem[] => {
    const cutout = content.cutouts.find((item) => item.collectionSlug === collection.slug);
    return cutout ? [{ slug: collection.slug, name: collection.name, image: cutout.image }] : [];
  });

  return (
    <HeroStage
      labelledBy="hero-title"
      items={items}
      backdropFocus={content.backdropFocus}
      backdrop={<HeroBackdrop image={content.backdrop} focus={content.backdropFocus} />}
    >
      <div className="relative z-10 flex flex-1 items-center justify-center px-5 pt-16">
        <div data-hero-focus="" className="w-fit">
          <div className={`flex flex-col items-center text-center ${EXIT}`}>
            <h1 id="hero-title" className="flex flex-col items-center">
              <Image
                src={content.logo.url}
                alt={content.logo.alt ?? ''}
                width={content.logo.width ?? 1600}
                height={content.logo.height ?? 903}
                preload
                fetchPriority="high"
                quality={65}
                // Slightly under the displayed 80vw: still sharp on dense phone screens, and lighter.
                sizes="(min-width: 640px) 32rem, 69vw"
                className="h-auto w-[min(80vw,32rem,60svh)] drop-shadow-[0_10px_34px_var(--color-hero-black)]"
              />
              {/* The soft shade moves with the text and keeps it readable over the bright core. */}
              <span className="relative isolate mt-4 max-w-[19rem] text-balance before:absolute before:-inset-x-16 before:-inset-y-7 before:-z-10 before:bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-black)_86%,transparent)_35%,transparent)] text-2xl font-semibold leading-tight text-hero-sand [text-shadow:0_1px_2px_var(--color-hero-black),0_0_22px_var(--color-hero-black)] sm:max-w-xl sm:text-3xl">
                {/* One sentence per line on phones. */}
                {content.tagline.split(/(?<=\.)\s+/).map((sentence) => (
                  <Fragment key={sentence}>
                    <span className="block sm:inline">{sentence}</span>{' '}
                  </Fragment>
                ))}
              </span>
            </h1>
            <div className="mt-7">
              <ButtonLink href={content.cta.href} variant="sand">
                {content.cta.label}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>

      {/* The extra bottom padding clears the section that overlaps the foot of the hero. */}
      <div className="relative z-10 flex flex-col items-center gap-1 px-3 pb-10">
        <ul className="flex flex-wrap items-center justify-center gap-x-2 text-[0.6rem] font-semibold uppercase tracking-[0.12em] sm:gap-x-3 sm:text-[0.68rem] sm:tracking-[0.2em] text-hero-sand [text-shadow:0_0_10px_var(--color-hero-black),0_1px_2px_var(--color-hero-black)] lg:absolute lg:bottom-14 lg:right-8 lg:flex-col lg:items-end lg:gap-y-2">
          {content.highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex items-center gap-2 sm:gap-3 after:size-1 after:rotate-45 after:bg-gold last:after:hidden lg:last:after:block"
            >
              {highlight}
            </li>
          ))}
        </ul>
        <Link
          href={content.scrollCue.href}
          className="inline-flex min-h-11 min-w-11 flex-col items-center justify-center text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-hero-sand [text-shadow:0_0_10px_var(--color-hero-black),0_1px_2px_var(--color-hero-black)] hover:text-gold"
        >
          {content.scrollCue.label}
          <ChevronDown aria-hidden="true" className="size-4 motion-safe:animate-bounce [animation-iteration-count:3]" />
        </Link>
      </div>
    </HeroStage>
  );
}
