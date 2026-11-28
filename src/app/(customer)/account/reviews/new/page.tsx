import type { Metadata } from 'next';
import { PageStub } from '@/shared/layout/page-stub';

export const metadata: Metadata = { title: 'Write a review' };

export default function NewReviewPage() {
  return (
    <PageStub
      title={'Write a review'}
      description={'Rating, review text and photos.'}
      plan="Batch 5"
    />
  );
}
