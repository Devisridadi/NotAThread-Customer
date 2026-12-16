import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSiteSettings } from '@/modules/content';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { buttonClass } from '@/shared/ui/button-link';
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';
import { WhatsAppIcon } from '@/shared/ui/whatsapp-icon';

const KINDS = {
  custom: {
    title: 'Custom order',
    description: 'A piece made from your idea. Send us the details on WhatsApp and we will tell you the price.',
    order: 'Hi Not a Thread, I would like to order a custom piece.\nWhat to make:\nSize and colours:\nNeeded by:',
    chat: 'Hi Not a Thread, I have a question about custom pieces.',
  },
  bulk: {
    title: 'Bulk order',
    description: 'Several pieces for a wedding, an event or a business. Send us the details on WhatsApp.',
    order: 'Hi Not a Thread, I would like to place a bulk order.\nPieces:\nQuantity:\nNeeded by:',
    chat: 'Hi Not a Thread, I have a question about bulk orders.',
  },
};

type Props = { params: Promise<{ kind: string }> };

const find = (kind: string) => (kind === 'custom' || kind === 'bulk' ? KINDS[kind] : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).kind)?.title ?? 'Order on WhatsApp', robots: { index: false } };
}

/** Custom and bulk orders are taken on WhatsApp. The number is the one in the admin settings. */
export default async function WhatsAppOrderPage({ params }: Props) {
  const found = find((await params).kind);
  if (!found) notFound();
  const { whatsappE164 } = await getSiteSettings();

  return (
    <Container className="py-8 sm:py-12">
      <PageHeader title={found.title} description={found.description} />
      <div className="flex flex-wrap gap-3">
        <a href={whatsappLink(whatsappE164, found.order)} className={buttonClass()}>
          <WhatsAppIcon className="size-5" />
          Order on WhatsApp
        </a>
        <a href={whatsappLink(whatsappE164, found.chat)} className={buttonClass('outline')}>
          Chat on WhatsApp
        </a>
      </div>
    </Container>
  );
}
