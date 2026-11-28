import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Privacy policy' };

export default function PrivacyPage() {
  return (
    <PageStub
      title={'Privacy policy'}
      description={'Policy text must be supplied and reviewed before launch.'}
      plan="Batch 2"
    />
  );
}
