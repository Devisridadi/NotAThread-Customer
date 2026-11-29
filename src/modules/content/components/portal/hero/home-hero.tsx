import type { HeroContent } from '@nat/contracts/content/landing';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { ButtonLink } from '@/shared/ui/button-link';

interface HomeHeroProps {
  content: HeroContent;
  /** The customer's name, added to the greeting. */
  name?: string;
  /** A line under the buttons, for example the order in progress. */
  status?: ReactNode;
}

/** The banner of the signed-in home page: a greeting, two links, an optional status line and a picture. */
export function HomeHero({ content, name, status }: HomeHeroProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="nat-glass grid gap-8 rounded-3xl border border-border bg-surface p-5 sm:p-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] @4xl:p-10 @7xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]"
    >
      <div className="flex max-w-2xl flex-col items-start">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-warning sm:text-sm">
          {name ? `${content.eyebrow}, ${name}` : content.eyebrow}
        </p>
        <h1 id="home-hero-title" className="mt-3 text-4xl font-semibold leading-[1.05] text-brand sm:text-5xl">
          {content.title}
        </h1>
        <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-text-muted sm:text-lg">{content.subtitle}</p>
        <div className="mt-6 grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap">
          <ButtonLink href={content.primaryCta.href}>{content.primaryCta.label}</ButtonLink>
          {content.secondaryCta && (
            <ButtonLink href={content.secondaryCta.href} variant="outline">
              {content.secondaryCta.label}
            </ButtonLink>
          )}
        </div>
        {status && <div className="mt-5 max-w-full">{status}</div>}
      </div>
      {content.image && (
        // Only where there is room beside the text. The picture takes the text's height.
        <div className="relative hidden min-h-64 @4xl:block">
          <Image
            src={content.image.url}
            alt={content.image.alt ?? ''}
            fill
            sizes="(min-width: 1536px) 32rem, (min-width: 1200px) 24rem, 1px"
            loading="eager"
            className={isCutout(content.image) ? 'object-contain' : 'rounded-2xl object-cover'}
          />
        </div>
      )}
    </section>
  );
}
