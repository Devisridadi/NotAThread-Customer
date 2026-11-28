import { routes } from '@nat/contracts/routes';
import type { MetadataRoute } from 'next';
import { getCollections, getFeaturedProducts } from '@/modules/catalog';
import { siteConfig } from '@/shared/lib/site-config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // TODO (Batch 2): list every published product, not only featured ones.
  const [collections, products] = await Promise.all([getCollections(), getFeaturedProducts()]);
  const paths = [
    routes.landing(),
    routes.products.list(),
    routes.contact(),
    ...collections.map((item) => routes.collections.detail(item.slug)),
    ...products.map((item) => routes.products.detail(item.slug)),
  ];
  return paths.map((path) => ({ url: new URL(path, siteConfig.url).toString() }));
}
