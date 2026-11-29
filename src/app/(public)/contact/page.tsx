import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { ContactView, getSiteSettings } from '@/modules/content';
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Ask about an order, a piece or an idea of your own.',
  alternates: { canonical: routes.contact() },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <Container className="@container py-8 sm:py-12">
      <PageHeader title="Contact us" description="We are happy to help with your order or your idea. No account is needed." />
      <ContactView settings={settings} defaults={{ name: '', email: '', mobile: '' }} />
    </Container>
  );
}
