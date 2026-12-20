import { routes } from '@nat/contracts/routes';
import type { ReactNode } from 'react';
import { getCollections } from '@/modules/catalog';
import { getSiteSettings } from '@/modules/content';
import { SiteFooter } from '@/shared/layout/site-footer';
import { SiteHeader } from '@/shared/layout/site-header';

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const [settings, collections] = await Promise.all([getSiteSettings(), getCollections()]);
  const collectionLinks = collections.map((item) => ({ label: item.name, href: routes.collections.detail(item.slug) }));
  // The header's Collections menu opens each collection on the shop page, so visitors stay in the shop.
  const shopCollectionLinks = collections.map((item) => ({ label: item.name, href: routes.shopCollections.detail(item.slug) }));

  return (
    <>
      <SiteHeader collectionLinks={collectionLinks} shopCollectionLinks={shopCollectionLinks} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} collectionLinks={collectionLinks} />
    </>
  );
}
