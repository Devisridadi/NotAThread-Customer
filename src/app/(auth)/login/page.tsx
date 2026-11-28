import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <PageStub
      title={'Sign in'}
      description={'Mobile number and password, or Google.'}
      plan="Batch 3"
    />
  );
}
