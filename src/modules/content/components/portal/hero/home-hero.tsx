import type { HeroContent } from '@nat/contracts/content/landing';
import { ButtonLink } from '@/shared/ui/button-link';
import { Media } from '@/shared/ui/media';

/** The banner of the signed-in home page. */
export function HomeHero({ content }: { content: HeroContent }) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="on-dark grid overflow-hidden rounded-3xl bg-night-plum text-text-inverse md:grid-cols-[3fr_2fr] 2xl:min-h-[22rem]"
    >
      <div className="order-2 flex flex-col items-start justify-center p-6 sm:p-10 md:order-1">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-lavender">{content.eyebrow}</p>
        <h1 id="home-hero-title" className="mt-3 text-4xl font-semibold text-gold lg:text-5xl">
          {content.title}
        </h1>
        <p className="mt-3 max-w-lg text-text-inverse/85">{content.subtitle}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink href={content.primaryCta.href} variant="gold">
            {content.primaryCta.label}
          </ButtonLink>
          {content.secondaryCta && (
            <ButtonLink href={content.secondaryCta.href} variant="outline-light">
              {content.secondaryCta.label}
            </ButtonLink>
          )}
        </div>
      </div>
      {content.image && (
        <Media
          image={content.image}
          sizes="(min-width: 768px) 40vw, 100vw"
          className="order-1 h-40 w-full sm:h-56 md:order-2 md:h-full"
          decorative
          eager
        />
      )}
    </section>
  );
}
