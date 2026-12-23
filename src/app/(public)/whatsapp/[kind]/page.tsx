import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLandingContent, getSiteSettings, IdeaForm } from '@/modules/content';
import type { OrderKind } from '@/shared/lib/order-message';
import { shareMetadata } from '@/shared/lib/seo';
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';

const KINDS = {
  custom: {
    title: 'Custom order',
    search: {
      title: 'Custom Tufted Rugs & Gifts from Your Idea',
      description: 'Order a custom tufted rug, pet portrait, frame or gift. Send your idea and photos on WhatsApp for a price. Made in Visakhapatnam and Anakapalli.',
    },
    description: 'A piece made from your idea. Tell us about it here, and we reply with a price on WhatsApp.',
  },
  bulk: {
    title: 'Bulk order',
    search: {
      title: 'Bulk Tufted Gifts for Weddings & Events',
      description: 'Handmade tufted gifts in bulk for weddings, events and businesses. Made in Visakhapatnam and Anakapalli. Tell us the quantity and date for a price.',
    },
    description: 'Several pieces for a wedding, an event or a business. Tell us what you need, and we reply with a price on WhatsApp.',
  },
};

type Props = { params: Promise<{ kind: string }> };

const find = (kind: string): OrderKind | null => (kind === 'custom' || kind === 'bulk' ? kind : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const kind = find((await params).kind);
  return kind ? shareMetadata({ ...KINDS[kind].search, path: `/whatsapp/${kind}` }) : { title: 'Order on WhatsApp', robots: { index: false } };
}

/** Custom and bulk orders are taken on WhatsApp. The number is the one in the admin settings. */
export default async function WhatsAppOrderPage({ params }: Props) {
  const kind = find((await params).kind);
  if (!kind) notFound();
  const [{ whatsappE164 }, { customise, bulk }] = await Promise.all([getSiteSettings(), getLandingContent()]);

  return (
    <Container className="py-8 sm:py-12">
      <PageHeader title={KINDS[kind].title} description={KINDS[kind].description} />
      <IdeaForm
        // Each page starts with its own empty form.
        key={kind}
        kind={kind}
        choices={kind === 'custom' ? (customise.steps[0]?.examples ?? []) : bulk.audiences}
        whatsapp={whatsappE164}
      />
    </Container>
  );
}
