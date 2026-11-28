import type { SiteSettings } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { AtSign, Mail, MessageCircle, Phone } from 'lucide-react';
import { ButtonLink } from '@/shared/ui/button-link';
import { Section } from '@/shared/ui/section';

export function ContactSection({ settings }: { settings: SiteSettings }) {
  const channels = [
    {
      label: 'WhatsApp',
      icon: MessageCircle,
      value: settings.whatsappE164,
      href: settings.whatsappE164 && `https://wa.me/${settings.whatsappE164.replace(/\D/g, '')}`,
    },
    {
      label: 'Phone',
      icon: Phone,
      value: settings.phoneE164,
      href: settings.phoneE164 && `tel:${settings.phoneE164}`,
    },
    { label: 'Email', icon: Mail, value: settings.email, href: settings.email && `mailto:${settings.email}` },
    {
      label: 'Instagram',
      icon: AtSign,
      value: settings.instagramUrl && 'Follow us',
      href: settings.instagramUrl,
    },
  ];

  return (
    <Section
      id="contact"
      eyebrow="Get in touch"
      title="Talk to us"
      action={<ButtonLink href={routes.contact()}>Open contact form</ButtonLink>}
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map(({ label, icon: Icon, value, href }) => (
          <li key={label} className="rounded-3xl border border-border bg-surface p-6">
            <Icon aria-hidden="true" className="size-6 text-brand" />
            <p className="mt-3 font-semibold">{label}</p>
            {href && value ? (
              <a href={href} className="inline-flex min-h-11 items-center break-all text-sm text-brand underline">
                {value}
              </a>
            ) : (
              <p className="flex min-h-11 items-center text-sm text-text-muted">To be added</p>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
