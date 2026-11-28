import { routes } from '@nat/contracts/routes';
import type { ReactNode } from 'react';
import { getCollections } from '@/modules/catalog';
import { getSiteSettings } from '@/modules/content';
import { LandingFooter } from '@/shared/layout/landing-footer';
import { SiteHeader } from '@/shared/layout/site-header';
import { DeepSpace } from '@/shared/ui/deep-space';
import { HashScroll } from '@/shared/ui/hash-scroll';

/** The landing page has its own frame, so its galaxy theme does not reach other pages. */
export default async function LandingLayout({ children }: { children: ReactNode }) {
  const [settings, collections] = await Promise.all([getSiteSettings(), getCollections()]);
  const collectionLinks = collections.map((item) => ({ label: item.name, href: routes.collections.detail(item.slug) }));

  return (
    // `data-landing` switches the page tokens to the hero palette (globals.css).
    // `--thread-x` keeps the yarn thread in the side margin, clear of the content.
    <div
      data-landing=""
      className="relative isolate bg-hero-black text-hero-sand [--thread-x:0px] overflow-x-clip lg:[--thread-x:max(0.75rem,calc((100vw_-_81rem)/2_-_1rem))]"
    >
      {/* Starts where the hero ends and scrolls with the page down to the footer. */}
      <DeepSpace className="top-[max(100svh,30rem)]" />
      <SiteHeader collectionLinks={collectionLinks} />
      <main id="main">{children}</main>
      <LandingFooter settings={settings} collectionLinks={collectionLinks} />
      <HashScroll />
    </div>
  );
}
