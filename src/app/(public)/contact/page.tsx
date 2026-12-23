import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import { ContactView, getSiteSettings } from '@/modules/content';
import { Container } from '@/shared/ui/container';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = {
  title: 'Contact Us in Visakhapatnam & Anakapalli',
  description: 'Contact Not a Thread, handmade tufted rugs and gifts in Visakhapatnam and Anakapalli. Reach us on WhatsApp, phone, email or Instagram.',
  alternates: { canonical: routes.contact() },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <Container className="@container py-8 sm:py-12">
      <PageHeader title="Contact us" description="We are happy to help with your order or your idea." />
      <ContactView settings={settings} defaults={{ name: '', email: '', mobile: '' }} />
    </Container>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 18 ---
//       <PageHeader title="Contact us" description="We are happy to help with your order or your idea. No account is needed." />
