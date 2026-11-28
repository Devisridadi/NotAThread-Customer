import type { HeroContent } from '@nat/contracts/content/landing';
import { ButtonLink } from '@/shared/ui/button-link';

/** ROUGH HERO for the signed-in home page. To be replaced with the final design. */
export function HomeHero({ content }: { content: HeroContent }) {
  return (
    <section aria-labelledby="home-hero-title" className="on-dark rounded-3xl bg-night-plum p-8 text-text-inverse sm:p-12">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-lavender">{content.eyebrow}</p>
      <h1 id="home-hero-title" className="mt-3 text-4xl font-semibold text-gold sm:text-5xl">
        {content.title}
      </h1>
      <p className="mt-3 max-w-lg text-text-inverse/85">{content.subtitle}</p>
      <div className="mt-7 flex flex-wrap gap-4">
        <ButtonLink href={content.primaryCta.href} variant="gold">
          {content.primaryCta.label}
        </ButtonLink>
        {content.secondaryCta && (
          <ButtonLink href={content.secondaryCta.href} variant="outline-light">
            {content.secondaryCta.label}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
