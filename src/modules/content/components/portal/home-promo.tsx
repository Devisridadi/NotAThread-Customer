import { ButtonLink } from '@/shared/ui/button-link';
import type { HomePromo as HomePromoContent } from '../../services/home.service';

export function HomePromo({ content }: { content: HomePromoContent }) {
  return (
    <section aria-labelledby="home-promo-title" className="rounded-3xl bg-surface-muted p-6 sm:p-10">
      <h2 id="home-promo-title" className="text-3xl font-semibold text-brand">
        {content.title}
      </h2>
      <p className="mt-2 max-w-xl text-text-muted">{content.body}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <ButtonLink href={content.cta.href}>{content.cta.label}</ButtonLink>
        {content.secondaryCta && (
          <ButtonLink href={content.secondaryCta.href} variant="outline">
            {content.secondaryCta.label}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
