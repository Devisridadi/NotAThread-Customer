import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Profile' };

export default function ProfilePage() {
  return (
    <PageStub
      title={'Profile'}
      description={'Your name, contact details and password.'}
      plan="Batch 3"
    />
  );
}
