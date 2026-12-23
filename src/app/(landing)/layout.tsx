import { routes } from '@nat/contracts/routes';
import type { ReactNode } from 'react';
import { getCollections } from '@/modules/catalog';
import { getLandingSaved, getSiteSettings } from '@/modules/content';
import { LandingFooter } from '@/shared/layout/landing-footer';
import { SiteHeader } from '@/shared/layout/site-header';
import { DeepSpace } from '@/shared/ui/deep-space';
import { HashScroll } from '@/shared/ui/hash-scroll';
import { SmoothScroll } from '@/shared/ui/smooth-scroll';

/** The landing page has its own frame, so its galaxy theme does not reach other pages. */
export default async function LandingLayout({ children }: { children: ReactNode }) {
  const [settings, collections, { headings }] = await Promise.all([getSiteSettings(), getCollections(), getLandingSaved()]);
  const collectionLinks = collections.map((item) => ({ label: item.name, href: routes.collections.detail(item.slug) }));

  return (
    // `data-landing` switches the page tokens to the hero palette (globals.css).
    <div
      data-landing=""
      className="relative isolate bg-hero-black text-hero-sand overflow-x-clip"
    >
      {/* Starts where the hero ends and scrolls with the page down to the footer. */}
      <DeepSpace className="top-[max(100svh,30rem)]" />
      <SiteHeader collectionLinks={collectionLinks} />
      <main id="main">{children}</main>
      <LandingFooter settings={settings} heading={headings.contact} />
      <HashScroll />
      <SmoothScroll />
    </div>
  );
}
