import { routes } from '@nat/contracts/routes';

/** Who is shopping: a signed-in customer, or a visitor on the public pages. */
export type Audience = 'customer' | 'guest';

/** The shop exists twice, and every link stays on the side the shopper is on. */
export function shopRoutes(audience: Audience) {
  return audience === 'guest'
    ? { list: routes.products.list, all: routes.products.all, detail: routes.products.detail, collections: routes.shopCollections }
    : {
        list: routes.customerProducts.list,
        all: routes.customerProducts.all,
        detail: routes.customerProducts.detail,
        collections: routes.customerCollections,
      };
}
