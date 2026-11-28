import type { Metadata } from 'next';
import { getCollections, getFeaturedProducts, HomeCollections, HomeProducts } from '@/modules/catalog';
import {
  getHomeHero,
  getHomePromo,
  getHomeShortcuts,
  getLandingContent,
  HomeHero,
  HomeOffers,
  HomePromo,
  HomeShortcuts,
} from '@/modules/content';
import { getNotifications, RecentNotifications } from '@/modules/notifications';

export const metadata: Metadata = { title: 'My home' };

export default async function CustomerHomePage() {
  const [hero, shortcuts, promo, content, collections, products, notifications] = await Promise.all([
    getHomeHero(),
    getHomeShortcuts(),
    getHomePromo(),
    getLandingContent(),
    getCollections(),
    getFeaturedProducts(),
    getNotifications(),
  ]);

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <HomeHero content={hero} />
        <HomeShortcuts shortcuts={shortcuts} />
      </div>
      <RecentNotifications notifications={notifications} />
      <HomeOffers offers={content.offers} />
      <HomeProducts products={products} />
      <HomeCollections collections={collections} />
      <HomePromo content={promo} />
    </div>
  );
}
