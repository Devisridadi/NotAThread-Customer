import { routes } from '@nat/contracts/routes';
import { Package } from 'lucide-react';
import Link from 'next/link';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';

export default function OrderNotFound() {
  return (
    <>
      <PageHeader title="Order" />
      <EmptyState
        icon={<Package className="size-6" />}
        title="Order not found"
        description="We could not find that order on your account."
        action={
          <Link href={routes.orders.list()} className={buttonClass()}>
            See my orders
          </Link>
        }
      />
    </>
  );
}
