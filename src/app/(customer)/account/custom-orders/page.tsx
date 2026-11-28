import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { getCustomRequests, RequestList } from '@/modules/requests';
import { ButtonLink } from '@/shared/ui/button-link';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'My custom orders' };

export default async function CustomOrdersPage() {
  const requests = await getCustomRequests();

  return (
    <div className="max-w-3xl">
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
      <RequestList requests={requests} />
    </div>
  );
}
