import { routes } from '@nat/contracts/routes';
import type { MetadataRoute } from 'next';
import { getCollections, getProducts, isSample } from '@/modules/catalog';
import { siteConfig } from '@/shared/lib/site-config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  const paths = [
    routes.landing(),
    routes.products.list(),
    '/whatsapp/custom',
    '/whatsapp/bulk',
    routes.contact(),
    routes.privacy(),
    routes.terms(),
    ...collections.filter((item) => !isSample(item)).map((item) => routes.collections.detail(item.slug)),
    ...products.map((item) => routes.products.detail(item.slug)),
  ];
  return paths.map((path) => ({ url: new URL(path, siteConfig.url).toString() }));
}
