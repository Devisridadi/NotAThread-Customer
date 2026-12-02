import type { Metadata } from 'next';
import { getCollections, getFeaturedProducts, getNewProducts, getProductsByIds, HomeCollections, HomeProducts } from '@/modules/catalog';
import {
  getHomeHero,
  getHomePromo,
  getHomeSaved,
  getHomeShortcuts,
  getOffers,
  HomeHero,
  HomeOffers,
  HomePromo,
  HomeShortcuts,
} from '@/modules/content';
import { getCurrentUser } from '@/modules/identity';
import { getNotifications, RecentNotifications } from '@/modules/notifications';
import { getFeaturedReviews, ProductReviews } from '@/modules/reviews';
import { getOrders, OrderInProgress } from '@/modules/orders';

export const metadata: Metadata = { title: 'My home' };

export default async function CustomerHomePage() {
  const [hero, picks, shortcuts, promo, collections, featured, newProducts, notifications, user, orders, reviews] = await Promise.all([
    getHomeHero(),
    getHomeSaved(),
    getHomeShortcuts(),
    getHomePromo(),
    getCollections(),
    getFeaturedProducts(),
    getNewProducts(),
    getNotifications(),
    getCurrentUser(),
    getOrders(),
    getFeaturedReviews('home'),
  ]);
  const [offers, picked] = await Promise.all([getOffers('home', picks.homeOfferIds), getProductsByIds(picks.homeProductIds)]);
  const products = picked.length > 0 ? picked : featured;
  const average = reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : null;

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <HomeHero content={hero} name={user.name} status={<OrderInProgress orders={orders} />} />
        <HomeShortcuts shortcuts={shortcuts} />
      </div>
      <HomeProducts id="home-new" title="New in the studio" products={newProducts} collections={collections} eagerCount={4} />
      <HomeProducts id="home-products" title="Picked for you" products={products} collections={collections} newIds={newProducts.map((item) => item.id)} filters />
      <RecentNotifications notifications={notifications} />
      <HomeOffers offers={offers} />
      <HomeCollections collections={collections} />
      {reviews.length > 0 && (
        <ProductReviews
          title="What customers say"
          list={{
            count: reviews.length,
            average,
            reviews: reviews.map((review) => ({ id: review.id, userDisplayName: `${review.userDisplayName} on ${review.productName}`, rating: review.rating, body: review.body, images: [], createdAt: '' })),
          }}
        />
      )}
      <HomePromo content={promo} />
    </div>
  );
}
