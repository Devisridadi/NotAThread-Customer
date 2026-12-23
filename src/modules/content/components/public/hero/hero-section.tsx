import type { LandingHeroContent } from '@nat/contracts/content/landing';
import { ArrowRight, Heart, Mouse } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { BrandStar } from '@/shared/ui/brand-star';
import { HeroBackdrop } from './hero-backdrop';
import { HeroStage } from './hero-stage';

/*
 * `--u` is one pixel of the 1672x941 mock-up at the current screen size, so the brand block keeps
 * the mock-up's proportions. Landscape screens centre it between the header and the scroll cue, and
 * short ones shrink it so the orbiting pieces have room above and below. Upright screens get their
 * own, larger unit. orbit-layout.ts keeps the same space free.
 */
const UNITS =
  '[--u:min(max(calc(100cqw/1672),calc(100cqh/941)),calc(100cqh/960))] top-16 bottom-[7.25rem] items-center ' +
  '[@media(max-aspect-ratio:11/10)]:[--u:min(calc(100cqw/500),calc(100cqh/900))] [@media(max-aspect-ratio:11/10)]:top-[calc(46cqh-var(--u)*218)]! [@media(max-aspect-ratio:11/10)]:bottom-auto!';

/* Fades and lifts the brand block as the page scrolls away. `--hero-exit` is set by HeroStage. */
// Its own layer, so the logo's shadow is drawn once and not on every scroll frame.
const EXIT =
  '[opacity:calc(1-var(--hero-exit,0)*1.15)] [translate:0_calc(var(--hero-exit,0)*-3rem)] [will-change:opacity,translate]';

const SHADOW = '[text-shadow:0_1px_3px_var(--color-hero-black),0_0_18px_var(--color-hero-black)]';

export function HeroSection({ content }: { content: LandingHeroContent }) {
  return (
    <HeroStage
      labelledBy="hero-title"
      orbiters={content.orbiters}
      scenery={content.scenery}
      horizon={content.horizon}
      backdrop={<HeroBackdrop image={content.backdrop} horizon={content.horizon} />}
    >
      <div className="pointer-events-none absolute inset-0 z-10 [container-type:size]">
        <div className={`absolute inset-x-0 flex justify-center ${UNITS}`}>
          <div data-hero-focus="" className="pointer-events-auto w-fit">
            <div className={`flex flex-col items-center text-center ${EXIT}`}>
              <BrandStar className="h-[calc(var(--u)*70)] w-[calc(var(--u)*65)] drop-shadow-[0_0_14px_var(--color-hero-peach)]" />
              {/* The header shows its own logo only once this one has scrolled away. */}
              <h1 id="hero-title" data-hero-brand="" className="mt-[calc(var(--u)*4)]">
                <Image
                  src={content.logo.url}
                  alt={content.logo.alt ?? ''}
                  width={content.logo.width ?? 1451}
                  height={content.logo.height ?? 1024}
                  preload
                  fetchPriority="high"
                  quality={85}
                  sizes="(max-aspect-ratio: 11/10) 91vw, 28vw"
                  className="h-auto w-[calc(var(--u)*430)] max-w-none drop-shadow-[0_6px_26px_var(--color-hero-black)] [@media(max-aspect-ratio:11/10)]:w-[calc(var(--u)*455)]"
                />
              </h1>
              <p
                className={`mt-[calc(var(--u)*14)] flex items-center gap-[0.35em] whitespace-nowrap text-[length:max(15px,calc(var(--u)*20))] leading-snug text-hero-sand ${SHADOW}`}
              >
                {content.tagline}
                <Heart aria-hidden="true" className="size-[1em]" strokeWidth={1.5} />
              </p>
              <Link
                href={content.cta.href}
                className="mt-[calc(var(--u)*20)] inline-flex h-[max(2.75rem,calc(var(--u)*47))] items-center justify-center gap-[0.6em] whitespace-nowrap rounded-full bg-hero-sand px-[max(1.25rem,calc(var(--u)*23))] text-[length:max(14px,calc(var(--u)*14.5))] font-medium text-hero-black shadow-[0_0_30px_color-mix(in_srgb,var(--color-hero-peach)_45%,transparent)] transition-colors hover:bg-hero-peach"
              >
                {content.cta.label}
                <ArrowRight aria-hidden="true" className="size-[1.2em]" strokeWidth={1.6} />
              </Link>
            </div>
          </div>
        </div>

        {/* Mouse users only: on small screens it would repeat the button above and crowd the foot. */}
        {/* `data-hero-front`: the page's rocket passes behind these (shared/ui/flight-craft.tsx). */}
        <Link
          data-hero-front=""
          href={content.scrollCue.href}
          className={`pointer-events-auto absolute bottom-4 left-1/2 hidden min-h-11 -translate-x-1/2 flex-col items-center justify-end gap-1 whitespace-nowrap px-3 text-xs text-hero-sand hover:text-hero-peach lg:flex ${SHADOW}`}
        >
          <Mouse aria-hidden="true" className="size-7" strokeWidth={1.1} />
          {content.scrollCue.label}
        </Link>
      </div>
    </HeroStage>
  );
}
