import { routes } from '@nat/contracts/routes';
import type { ReactNode } from 'react';
import { getCollections } from '@/modules/catalog';
import { getLandingContent, getSiteSettings } from '@/modules/content';
import { LandingFooter } from '@/shared/layout/landing-footer';
import { SiteHeader } from '@/shared/layout/site-header';
import { GalaxySky } from '@/shared/ui/galaxy-sky';
import { HashScroll } from '@/shared/ui/hash-scroll';

/** The landing page has its own frame, so its galaxy theme does not reach other pages. */
export default async function LandingLayout({ children }: { children: ReactNode }) {
  const [settings, collections, content] = await Promise.all([getSiteSettings(), getCollections(), getLandingContent()]);
  const collectionLinks = collections.map((item) => ({ label: item.name, href: routes.collections.detail(item.slug) }));

  return (
    // `data-landing` switches the page tokens to the hero palette (globals.css).
    <div data-landing="" className="relative isolate bg-hero-black text-hero-sand">
      <GalaxySky image={content.sky} />
      <SiteHeader collectionLinks={collectionLinks} />
      <main id="main">{children}</main>
      <LandingFooter settings={settings} collectionLinks={collectionLinks} horizon={content.hero.horizon} />
      <HashScroll />
    </div>
  );
}
