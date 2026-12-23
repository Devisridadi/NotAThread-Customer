import { SOCIAL_PLATFORMS, type SectionHeading as Heading, type SiteSettings } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import FuzzyCritterFooter from '@/shared/ui/fuzzy-critter-footer';
import { SectionHeading } from '@/shared/ui/section-heading';

interface LandingFooterProps {
  settings: SiteSettings;
  /** The "Get in touch" words, edited in the admin. */
  heading: Heading;
}

/** "Get in touch": every way to reach the shop. It stands where the footer's link columns would be. */
function GetInTouch({ settings, heading }: LandingFooterProps) {
  const whatsapp = settings.whatsappE164;
  const channels = [
    { label: 'WhatsApp', value: whatsapp, href: whatsapp && `https://wa.me/${whatsapp.replace(/\D/g, '')}` },
    { label: 'Phone', value: settings.phoneE164, href: settings.phoneE164 && `tel:${settings.phoneE164}` },
    { label: 'Email', value: settings.email, href: settings.email && `mailto:${settings.email}` },
    { label: 'Instagram', value: settings.instagramUrl && 'Follow us', href: settings.instagramUrl },
    // Other pages appear only once the admin adds them.
    ...(settings.socialLinks ?? []).map((link) => ({ label: SOCIAL_PLATFORMS[link.platform].label, value: 'Follow us', href: link.url })),
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative z-3 mx-auto grid max-w-[81rem] scroll-mt-20 gap-5 pt-3 md:pt-6 min-[960px]:grid-cols-[4fr_7fr] min-[960px]:items-center min-[960px]:gap-8 lg:grid-cols-[4fr_6fr] lg:gap-14"
    >
      <div className="flex flex-col gap-4">
        <SectionHeading id="contact-title" heading={heading} />
        <p className="max-w-md leading-relaxed text-hero-sand/90">
          Handcrafted, custom made, unique creations. Made in {settings.serviceAreas.join(' and ')}, delivered worldwide.
        </p>
      </div>
      <dl className="grid gap-x-6 lg:gap-x-8 border-t border-hero-lavender/40 sm:grid-cols-2">
        {channels.map(({ label, value, href }) => (
          <div key={label} className="flex min-h-12 items-center justify-between gap-4 border-b border-hero-lavender/40 sm:min-h-16 sm:flex-col sm:items-start sm:justify-center sm:gap-0 sm:py-2.5">
            <dt className="text-sm text-hero-sand/80">{label}</dt>
            <dd className="text-right font-semibold max-sm:text-[0.94rem] sm:text-left md:max-xl:text-[0.94rem]">
              {value && href ? (
                <a href={href} className="inline-flex min-h-11 items-center underline decoration-hero-sand/40 underline-offset-4 [overflow-wrap:anywhere] hover:text-hero-peach">
                  {value}
                </a>
              ) : (
                'To be added'
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** The landing page's footer: how to reach us on a planet horizon, with fuzzy creatures that drop in along the bottom. */
export function LandingFooter({ settings, heading }: LandingFooterProps) {
  return (
    <FuzzyCritterFooter
      wordmark="Not a Thread"
      logo={{ src: '/images/brand/logo-footer-v2.webp', alt: 'Not a Thread', width: 900, height: 635 }}
      top={<GetInTouch settings={settings} heading={heading} />}
      legal={[
        { label: 'Privacy policy', href: routes.privacy() },
        { label: 'Terms and conditions', href: routes.terms() },
      ]}
      copyright={`© ${new Date().getFullYear()} Not a Thread. All rights reserved.`}
    />
  );
}
