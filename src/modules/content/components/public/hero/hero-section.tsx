import type { HeroHighlight, LandingHeroContent } from '@nat/contracts/content/landing';
import { ArrowRight, Gem, Hand, Heart, Mouse, Truck, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { BrandStar } from '@/shared/ui/brand-star';
import { HeroBackdrop } from './hero-backdrop';
import { HeroStage } from './hero-stage';

const ICONS: Record<HeroHighlight['icon'], LucideIcon> = { hand: Hand, gem: Gem, truck: Truck };

/*
 * `--u` is one pixel of the 1672x941 mock-up at the current screen size, so the brand block keeps
 * the mock-up's proportions. Upright screens get their own, larger unit.
 */
const UNITS =
  '[--u:max(calc(100cqw/1672),calc(100cqh/941))] top-[calc(50cqh-var(--u)*262)] ' +
  '[@media(max-aspect-ratio:11/10)]:[--u:min(calc(100cqw/500),calc(100cqh/900))] [@media(max-aspect-ratio:11/10)]:top-[calc(46cqh-var(--u)*195)]';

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
              <h1 id="hero-title" className="mt-[calc(var(--u)*4)]">
                <Image
                  src={content.logo.url}
                  alt={content.logo.alt ?? ''}
                  width={content.logo.width ?? 1600}
                  height={content.logo.height ?? 903}
                  preload
                  fetchPriority="high"
                  quality={65}
                  sizes="(max-aspect-ratio: 11/10) 70vw, 22vw"
                  className="h-auto w-[calc(var(--u)*340)] max-w-none drop-shadow-[0_6px_26px_var(--color-hero-black)] [@media(max-aspect-ratio:11/10)]:w-[calc(var(--u)*390)]"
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

        <div className="absolute inset-x-0 bottom-3 flex flex-col items-center gap-3 lg:static">
          <Link
            href={content.scrollCue.href}
            className={`pointer-events-auto flex min-h-11 flex-col items-center justify-end gap-1 px-3 text-xs text-hero-sand hover:text-hero-peach lg:absolute lg:bottom-[8.4%] lg:left-1/2 lg:-translate-x-1/2 lg:text-sm ${SHADOW}`}
          >
            <span aria-hidden="true" className="hidden h-5 w-px bg-current lg:block" />
            <Mouse aria-hidden="true" className="size-5 lg:size-9" strokeWidth={1.1} />
            {content.scrollCue.label}
          </Link>
          <ul className="flex items-center justify-center divide-x divide-hero-lavender/35 lg:absolute lg:bottom-[7%] lg:right-[3.9%]">
            {content.highlights.map((highlight) => {
              const Icon = ICONS[highlight.icon];
              return (
                <li key={highlight.label} className="flex items-center gap-2 px-3 xl:gap-3 xl:px-6 lg:last:pr-0">
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-hero-sand xl:size-8" strokeWidth={1.2} />
                  <span className={`max-w-[6.5em] text-[0.7rem] leading-tight text-hero-sand xl:text-sm ${SHADOW}`}>
                    {highlight.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </HeroStage>
  );
}
