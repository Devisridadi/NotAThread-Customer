import { routes } from '@nat/contracts/routes';
import { SearchX } from 'lucide-react';
import { ButtonLink } from '@/shared/ui/button-link';
import { Container } from '@/shared/ui/container';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';

/** A missing piece or collection keeps the shop's header and footer. */
export default function PublicNotFound() {
  return (
    <Container className="py-8 sm:py-12">
      <PageHeader title="Page not found" />
      <EmptyState
        icon={<SearchX className="size-6" />}
        title="We could not find that page"
        description="It may have moved, or the address may be mistyped."
        action={<ButtonLink href={routes.products.list()}>Go to the shop</ButtonLink>}
      />
    </Container>
  );
}
