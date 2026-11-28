'use client';

import { routes } from '@nat/contracts/routes';
import { useRouter } from 'next/navigation';
import { buttonClass } from '@/shared/ui/button-link';

/** "or" divider and the Google option. In the preview it opens the customer home. */
export function GoogleButton() {
  const router = useRouter();

  return (
    <>
      <div className="my-5 flex items-center gap-4 text-sm text-text-muted">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
      <button type="button" onClick={() => router.push(routes.home())} className={`${buttonClass('outline')} w-full`}>
        <span aria-hidden="true" className="font-display text-xl font-bold leading-none">
          G
        </span>
        Continue with Google
      </button>
    </>
  );
}
