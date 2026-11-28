import type { Metadata } from 'next';
import { RequestForm } from '@/modules/requests';
import { getRequestFormData } from '../../_lib/request-form-data';

export const metadata: Metadata = { title: 'Request a custom piece' };

export default async function NewCustomOrderPage() {
  const data = await getRequestFormData();

  return <RequestForm kind="custom" {...data} />;
}
