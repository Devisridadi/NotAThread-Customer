'use client';

import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { previewSubmit } from '@/shared/lib/preview-submit';
import { buttonClass } from '@/shared/ui/button-link';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';

/** Shown after a first Google sign-in. The number is required only before the first order (D11). */
export function AddMobileForm() {
  const router = useRouter();

  return (
    <>
      <form {...previewSubmit(() => router.push(routes.home()))} className="space-y-4">
        <MobileField />
        <button type="submit" className={`${buttonClass()} w-full`}>
          Save and continue
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link
          href={routes.home()}
          className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
        >
          Skip for now
        </Link>
      </p>
      <div className="mt-3">
        <Notice>Preview: the number is not saved.</Notice>
      </div>
    </>
  );
}
