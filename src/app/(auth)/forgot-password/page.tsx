import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <PageStub
      title={'Forgot password'}
      description={'Request a reset link by email.'}
      plan="Batch 3"
    />
  );
}
