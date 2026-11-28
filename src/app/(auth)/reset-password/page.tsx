import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Reset password' };

export default function ResetPasswordPage() {
  return (
    <PageStub
      title={'Reset password'}
      description={'Set a new password from the emailed link.'}
      plan="Batch 3"
    />
  );
}
