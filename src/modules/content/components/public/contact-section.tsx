import type { SectionHeading as Heading, SiteSettings } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { BrandStar } from '@/shared/ui/brand-star';
import { SectionHeading } from '@/shared/ui/section-heading';
import { BUTTON_SAND, GLASS_PANEL, PANEL_STAR, SECTION_SPACE, SHELL } from '@/shared/ui/theme';

const FIELD =
  'w-full rounded-md border border-hero-lavender/70 bg-hero-black px-3.5 text-hero-sand disabled:cursor-not-allowed';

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
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className={SECTION_SPACE}>
      <div className={`grid gap-14 lg:grid-cols-[4fr_6fr] ${SHELL}`}>
        <div className="flex flex-col gap-6">
          <SectionHeading id="contact-title" heading={heading} />
          <p className="leading-relaxed text-hero-sand/90">Serving {settings.serviceAreas.join(' and ')}.</p>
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

        {/* The fields stay disabled until the API can receive an enquiry, so nothing typed is lost. */}
        <div className={`relative flex flex-col gap-6 p-6 sm:p-11 ${GLASS_PANEL}`}>
          <BrandStar className={PANEL_STAR} />
          <p id="enquiry-note" className="text-sm text-hero-sand/90">
            The online enquiry form is not open yet.
          </p>
          <fieldset disabled aria-describedby="enquiry-note" className="grid gap-5 opacity-70 sm:grid-cols-2">
            <legend className="sr-only">Enquiry form</legend>
            <label className="flex flex-col gap-2 text-sm">
              Name
              <input type="text" autoComplete="name" className={`${FIELD} h-12`} />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              Phone
              <input type="tel" autoComplete="tel" className={`${FIELD} h-12`} />
            </label>
            <label className="flex flex-col gap-2 text-sm sm:col-span-2">
              Email
              <input type="email" autoComplete="email" className={`${FIELD} h-12`} />
            </label>
            <label className="flex flex-col gap-2 text-sm sm:col-span-2">
              Your message
              <textarea rows={5} className={`${FIELD} resize-y py-3`} />
            </label>
          </fieldset>
          <Link href={routes.contact()} className={`${BUTTON_SAND} self-start`}>
            Open contact page
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
