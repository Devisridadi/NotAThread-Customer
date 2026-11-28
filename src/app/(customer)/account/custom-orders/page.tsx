import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getCollections } from '@/modules/catalog';
import { getCustomOrderDeliveries } from '@/modules/orders';
import { getCustomRequests, RequestList, type RequestPicture } from '@/modules/requests';
import { ButtonLink } from '@/shared/ui/button-link';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'My custom orders' };

export default async function CustomOrdersPage() {
  const [requests, orders, collections] = await Promise.all([
    getCustomRequests(),
    getCustomOrderDeliveries(),
    getCollections(),
  ]);
  const deliveredRefs = orders.filter((order) => order.status === 'delivered').map((order) => order.ref);
  // The customer's first reference photo, or else the picture of the collection, marked as such.
  const pictures = Object.fromEntries(
    requests.flatMap((request): [string, RequestPicture][] => {
      const own = request.attachments[0];
      if (own) return [[request.id, { image: own, note: null }]];
      const collection = collections.find((entry) => entry.id === request.collectionId);
      if (!collection?.image) return [];
      return [[request.id, { image: collection.image, note: `Picture from the ${collection.name} collection.` }]];
    }),
  );

  return (
    <>
      <PageHeader
        title="Custom orders"
        description="Your custom and bulk requests and their quotations."
        action={
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={routes.customOrders.new()}>New custom order</ButtonLink>
            <ButtonLink href={routes.customOrders.newBulk()} variant="outline">
              Bulk enquiry
            </ButtonLink>
          </div>
        }
      />
      <RequestList requests={requests} deliveredRefs={deliveredRefs} pictures={pictures} />
    </>
  );
}
