import { routes } from '@nat/contracts/routes';
import { Brush } from 'lucide-react';
import Link from 'next/link';
import { buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';

export default function RequestNotFound() {
  return (
    <>
      <PageHeader title="Request" />
      <EmptyState
        icon={<Brush className="size-6" />}
        title="Request not found"
        description="We could not find that request on your account."
        action={
          <Link href={routes.customOrders.list()} className={buttonClass()}>
            See my requests
          </Link>
        }
      />
    </>
  );
}
