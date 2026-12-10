import { SOCIAL_PLATFORMS, type SectionHeading as Heading, type SiteSettings } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { BrandStar } from '@/shared/ui/brand-star';
import { SectionHeading } from '@/shared/ui/section-heading';
import { BUTTON_SAND, GLASS_PANEL, PANEL_STAR, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

export function ContactSection({ settings, heading }: { settings: SiteSettings; heading: Heading }) {
  const channels = [
    { label: 'Phone', value: settings.phoneE164, href: settings.phoneE164 && `tel:${settings.phoneE164}` },
    { label: 'Email', value: settings.email, href: settings.email && `mailto:${settings.email}` },
    {
      label: 'WhatsApp',
      value: settings.whatsappE164,
      href: settings.whatsappE164 && `https://wa.me/${settings.whatsappE164.replace(/\D/g, '')}`,
    },
    { label: 'Instagram', value: settings.instagramUrl && 'Follow us', href: settings.instagramUrl },
    ...(settings.socialLinks ?? []).map((link) => ({ label: SOCIAL_PLATFORMS[link.platform].label, value: 'Follow us', href: link.url })),
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className={SECTION_SPACE}>
      <div className={`grid gap-14 lg:grid-cols-[4fr_6fr] ${SHELL}`}>
        <div className="flex flex-col gap-6">
          <SectionHeading id="contact-title" heading={heading} />
          <p className="leading-relaxed text-hero-sand/90">Based in {settings.serviceAreas.join(' and ')}, delivering worldwide.</p>
          <dl className="divide-y divide-hero-lavender/40 border-y border-hero-lavender/40">
            {channels.map(({ label, value, href }) => (
              <div key={label} className="flex min-h-16 flex-wrap items-center justify-between gap-x-4">
                <dt className="font-semibold">{label}</dt>
                <dd className="text-hero-sand/90">
                  {value && href ? (
                    <a href={href} className="inline-flex min-h-11 items-center break-all underline underline-offset-4 hover:text-hero-peach">
                      {value}
                    </a>
                  ) : (
                    'To be added'
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* A short card leads to the contact page, which has the form. */}
        <div className={`relative flex flex-col items-start gap-5 self-center p-6 sm:p-11 ${GLASS_PANEL}`}>
          <BrandStar className={PANEL_STAR} />
          <h3 className={`${SERIF} text-balance text-4xl leading-tight`}>Have something in mind?</h3>
          <p className="max-w-md leading-relaxed text-hero-sand/90">
            Tell us about the piece, the occasion and when you need it. Our contact page shows how to reach us.
          </p>
          <Link href={routes.contact()} className={BUTTON_SAND}>
            Contact us
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
