import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Contact us' };

export default function ContactPage() {
  return (
    <PageStub
      title={'Contact us'}
      description={'Contact form and business contact details.'}
      plan="Batch 2"
    />
  );
}
