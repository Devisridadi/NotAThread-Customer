import type { Metadata } from 'next';
import { ContactView, getSiteSettings } from '@/modules/content';
import { getCurrentUser } from '@/modules/identity';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Contact us' };

export default async function CustomerContactPage() {
  const [settings, user] = await Promise.all([getSiteSettings(), getCurrentUser()]);

  return (
    <>
      <PageHeader title="Contact us" description="We are happy to help with your order or your idea." />
      <ContactView
        settings={settings}
        defaults={{ name: user.name, email: user.email ?? '', mobile: user.mobileE164?.replace(/^\+91/, '') ?? '' }}
      />
    </>
  );
}
