import { routes } from '@nat/contracts/routes';
import { SearchX } from 'lucide-react';
import { ButtonLink } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';

export default function CustomerNotFound() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState
        icon={<SearchX className="size-6" />}
        title="We could not find that page"
        description="It may have moved, or the address may be mistyped."
        action={<ButtonLink href={routes.home()}>Go to my home</ButtonLink>}
      />
    </>
  );
}
