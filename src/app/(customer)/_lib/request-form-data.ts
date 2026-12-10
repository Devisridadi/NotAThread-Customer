import { getCollections, getFeaturedProducts, isSample } from '@/modules/catalog';
import { getSiteSettings } from '@/modules/content';
import { getCurrentUser } from '@/modules/identity';
import { getRequestSteps } from '@/modules/requests';

/** Everything the custom and bulk request forms need from other modules. */
export async function getRequestFormData() {
  const [collections, products, steps, settings, user] = await Promise.all([
    getCollections(),
    getFeaturedProducts(),
    getRequestSteps(),
    getSiteSettings(),
    getCurrentUser(),
  ]);

  return {
    // Samples are left out: a request must name a real collection or piece.
    collections: collections.filter((item) => !isSample(item)).map((collection) => ({ value: collection.id, label: collection.name })),
    products: products.filter((item) => !isSample(item)).map((product) => ({ value: product.id, label: product.name })),
    steps,
    deliveryNote: `Local delivery in ${settings.serviceAreas.join(' and ')}. We also deliver worldwide, with the charge added after you order.`,
    defaultPhone: user.mobileE164?.replace(/^\+91/, '') ?? '',
  };
}
