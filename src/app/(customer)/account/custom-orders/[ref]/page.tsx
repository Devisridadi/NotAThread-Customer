import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAddresses } from '@/modules/identity';
import { CustomOrderProgress, OrderPoller } from '@/modules/orders';
import { getCustomRequest, RequestDetail } from '@/modules/requests';
import { getReviewTargets, ItemReviewLink } from '@/modules/reviews';
import { Panel } from '@/shared/ui/panel';

type Props = { params: Promise<{ ref: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const detail = await getCustomRequest((await params).ref);
  return { title: detail ? `Request ${detail.request.ref}` : 'Request not found' };
}

export default async function CustomOrderDetailPage({ params }: Props) {
  const detail = await getCustomRequest((await params).ref);
  if (!detail) notFound();

  const { order, request } = detail;
  const addresses = request.status === 'quoted' ? await getAddresses() : [];
  const target = order?.status === 'delivered' ? (await getReviewTargets()).find((item) => item.orderId === order.id) : undefined;
  const open = order ? order.status !== 'delivered' && order.status !== 'cancelled' : request.status !== 'withdrawn';

  return (
    <>
      {/* Quotations, messages and progress move on their own: look again every minute while it is open (D2). */}
      <OrderPoller active={open} />
      <RequestDetail
        detail={detail}
        addresses={addresses}
        progress={
          order && (
            <>
              <CustomOrderProgress order={order} />
              {target && (
                <Panel title="Your review">
                  <ItemReviewLink orderRef={order.ref} productId={null} review={target.review} />
                </Panel>
              )}
            </>
          )
        }
      />
    </>
  );
}
