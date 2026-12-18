import { SOCIAL_PLATFORMS, type SiteSettings } from '@nat/contracts/content/landing';
import { AtSign, Camera, Globe, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Panel } from '@/shared/ui/panel';
import { ContactForm, type ContactDefaults } from './contact-form';

/** The business contact details and the enquiry form. Needs a `@container` parent. */
export function ContactView({ settings, defaults }: { settings: SiteSettings; defaults: ContactDefaults }) {
  const channels = [
    {
      label: 'WhatsApp',
      Icon: MessageCircle,
      value: settings.whatsappE164,
      href: settings.whatsappE164 && `https://wa.me/${settings.whatsappE164.replace(/\D/g, '')}`,
    },
    { label: 'Phone', Icon: Phone, value: settings.phoneE164, href: settings.phoneE164 && `tel:${settings.phoneE164}` },
    { label: 'Email', Icon: AtSign, value: settings.email, href: settings.email && `mailto:${settings.email}` },
    { label: 'Instagram', Icon: Camera, value: settings.instagramUrl && 'Follow us', href: settings.instagramUrl },
    ...(settings.socialLinks ?? []).map((link) => ({ label: SOCIAL_PLATFORMS[link.platform].label, Icon: Globe, value: 'Follow us', href: link.url })),
  ];

  return (
    <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Panel title="Send us a message" description="Ask about an order, a piece or an idea of your own. Your message opens in WhatsApp.">
        <ContactForm defaults={defaults} whatsapp={settings.whatsappE164} />
      </Panel>
      <Panel title="Reach us">
        <dl className="divide-y divide-border border-y border-border">
          {channels.map(({ label, Icon, value, href }) => (
            <div key={label} className="flex min-h-16 flex-wrap items-center justify-between gap-x-4">
              <dt className="flex items-center gap-2.5 text-sm font-semibold">
                <Icon aria-hidden="true" className="size-4 text-brand" />
                {label}
              </dt>
              <dd className="text-sm text-text-muted">
                {value && href ? (
                  <a href={href} className="inline-flex min-h-11 items-center break-all underline underline-offset-4">
                    {value}
                  </a>
                ) : (
                  'To be added'
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-start gap-2.5 text-sm text-text-muted">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
          Based in {settings.serviceAreas.join(' and ')}, delivering worldwide.
        </p>
      </Panel>
    </div>
  );
}
