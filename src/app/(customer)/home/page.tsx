import type { Metadata } from 'next';
import { getCollections, getFeaturedProducts, getNewProducts, HomeCollections, HomeProducts } from '@/modules/catalog';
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
import { getCurrentUser } from '@/modules/identity';
import { getNotifications, RecentNotifications } from '@/modules/notifications';
import { getOrders, OrderInProgress } from '@/modules/orders';

export const metadata: Metadata = { title: 'My home' };

export default async function CustomerHomePage() {
  const [hero, shortcuts, promo, content, collections, products, newProducts, notifications, user, orders] =
    await Promise.all([
      getHomeHero(),
      getHomeShortcuts(),
      getHomePromo(),
      getLandingContent(),
      getCollections(),
      getFeaturedProducts(),
      getNewProducts(),
      getNotifications(),
      getCurrentUser(),
      getOrders(),
    ]);

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <HomeHero content={hero} name={user.name} status={<OrderInProgress orders={orders} />} />
        <HomeShortcuts shortcuts={shortcuts} />
      </div>
      {/* SAMPLE: the newest pieces are picked by hand until products have dates. */}
      <HomeProducts
        id="home-new"
        title="New in the studio"
        note="Sample pieces, picked by hand until products have dates."
        products={newProducts}
        collections={collections}
        eagerCount={4}
      />
      <HomeProducts
        id="home-products"
        title="Picked for you"
        note="Sample products. Prices are placeholders."
        products={products}
        collections={collections}
        newIds={newProducts.map((item) => item.id)}
        filters
      />
      <RecentNotifications notifications={notifications} />
      <HomeOffers offers={content.offers} />
      <HomeCollections collections={collections} />
      <HomePromo content={promo} />
    </div>
  );
}
