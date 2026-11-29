import type { Metadata } from 'next';
import { ModelCredits } from '@/shared/layout/model-credits';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Terms' };

export default function TermsPage() {
  return (
    <PageStub
      title={'Terms'}
      description={'Terms text must be supplied and reviewed before launch.'}
      plan="Batch 2"
    >
      <ModelCredits />
    </PageStub>
  );
}
