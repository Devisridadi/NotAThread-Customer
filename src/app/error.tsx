'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { GalaxyMessage } from '@/shared/ui/galaxy-message';
import { BUTTON_LINE, BUTTON_SAND } from '@/shared/ui/theme';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <GalaxyMessage title="Something went wrong" description="We could not load this page. Please try again.">
      <button type="button" onClick={reset} className={BUTTON_SAND}>
        Try again
      </button>
      <Link href={routes.landing()} className={BUTTON_LINE}>
        Back to home
      </Link>
    </GalaxyMessage>
  );
}
