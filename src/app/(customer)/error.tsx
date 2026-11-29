'use client';

import { routes } from '@nat/contracts/routes';
import { TriangleAlert } from 'lucide-react';
import { ButtonLink, buttonClass } from '@/shared/ui/button-link';
import { EmptyState } from '@/shared/ui/empty-state';
import { PageHeader } from '@/shared/ui/page-header';

/** A failed customer page keeps the customer header and menu. */
export default function CustomerError({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <PageHeader title="Something went wrong" />
      <EmptyState
        icon={<TriangleAlert className="size-6" />}
        title="We could not load this page"
        description="Please try again."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className={buttonClass()}>
              Try again
            </button>
            <ButtonLink href={routes.home()} variant="outline">
              Go to my home
            </ButtonLink>
          </div>
        }
      />
    </>
  );
}
