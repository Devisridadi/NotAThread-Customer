import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCollections } from '@/modules/catalog';
import { CustomOrderProgress, getCustomOrderDelivery } from '@/modules/orders';
import { getCustomRequest, RequestDetail } from '@/modules/requests';

type Props = { params: Promise<{ ref: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const detail = await getCustomRequest((await params).ref);
  return { title: detail ? `Request ${detail.request.ref}` : 'Request not found' };
}

export default async function CustomOrderDetailPage({ params }: Props) {
  const detail = await getCustomRequest((await params).ref);
  if (!detail) notFound();

  const [collections, order] = await Promise.all([
    getCollections(),
    detail.request.orderId ? getCustomOrderDelivery(detail.request.ref) : null,
  ]);
  const collection = collections.find((entry) => entry.id === detail.request.collectionId);

  return (
    <RequestDetail
      detail={detail}
      collectionName={collection?.name ?? null}
      progress={order && <CustomOrderProgress order={order} />}
    />
  );
}
