'use client';

import { profileSchema } from '@nat/contracts/identity/schemas';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { text, useApiForm } from '@/shared/lib/use-api-form';
import { buttonClass } from '@/shared/ui/button-link';
import { MobileField } from '@/shared/ui/mobile-field';
import { Notice } from '@/shared/ui/notice';
import { updateProfile } from '../../services/account.service';

/** Shown after a first Google sign-in. The number is required only before the first order (D11). */
export function AddMobileForm({ next = null }: { next?: string | null }) {
  const form = useApiForm();
  const onward = next ?? routes.home();

  return (
    <>
      <form
        {...form.props(async (data) => {
          const body = { mobile: text(data, 'mobile') };
          form.check(profileSchema, body);
          await updateProfile(body);
          window.location.assign(onward);
          return 'leaving';
        })}
        className="space-y-4"
      >
        <MobileField error={form.errors.mobile} />
        <Notice tone="warning">{form.message}</Notice>
        <button type="submit" disabled={form.pending} className={`${buttonClass()} w-full disabled:opacity-60`}>
          {form.pending ? 'Saving…' : 'Save and continue'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link
          href={onward}
          className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
        >
          Skip for now
        </Link>
      </p>
    </>
  );
}
