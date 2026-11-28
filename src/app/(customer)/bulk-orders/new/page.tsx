import type { Metadata } from 'next';
import { RequestForm } from '@/modules/requests';
import { getRequestFormData } from '../../_lib/request-form-data';

export const metadata: Metadata = { title: 'Bulk order enquiry' };

export default async function NewBulkOrderPage() {
  const data = await getRequestFormData();

  return <RequestForm kind="bulk" {...data} />;
}
