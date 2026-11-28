import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <PageStub
      title={'Create account'}
      description={'Name, email, mobile number and password.'}
      plan="Batch 3"
    />
  );
}
