import { SOCIAL_PLATFORMS, type SiteSettings } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import FuzzyCritterFooter, { type FooterLink } from '@/shared/ui/fuzzy-critter-footer';
import type { NavLink } from './nav-links';

interface LandingFooterProps {
  settings: SiteSettings;
  collectionLinks: NavLink[];
}

/** The landing page's footer: links on a planet horizon, with fuzzy creatures that drop in along the bottom. */
export function LandingFooter({ settings, collectionLinks }: LandingFooterProps) {
  const contact = (label: string, value: string | null | undefined, href: string | null | undefined): FooterLink =>
    value && href ? { label: value, href, external: href.startsWith('http') } : { label: `${label}: to be added` };

  const contacts: FooterLink[] = [
    contact('Phone', settings.phoneE164, settings.phoneE164 && `tel:${settings.phoneE164}`),
    contact('Email', settings.email, settings.email && `mailto:${settings.email}`),
    contact(
      'WhatsApp',
      // Named, because it is often the same number as the phone.
      settings.whatsappE164 && 'WhatsApp us',
      settings.whatsappE164 && `https://wa.me/${settings.whatsappE164.replace(/\D/g, '')}`,
    ),
    contact('Instagram', settings.instagramUrl && 'Instagram', settings.instagramUrl),
    // Other pages appear only once the admin adds them.
    ...(settings.socialLinks ?? []).map((link) => ({ label: SOCIAL_PLATFORMS[link.platform].label, href: link.url, external: true })),
  ];

  return (
    <FuzzyCritterFooter
      wordmark="Not a Thread"
      logo={{ src: '/images/brand/logo-footer.webp', alt: 'Not a Thread', width: 1080, height: 609 }}
      tagline={`Handcrafted, custom made, unique creations. Made in ${settings.serviceAreas.join(' and ')}, delivered worldwide.`}
      columns={[
        { title: 'Collections', links: collectionLinks },
        {
          title: 'Support',
          links: [
            { label: 'Contact', href: routes.contact() },
            // Both open WhatsApp.
            { label: 'Custom orders', href: routes.customOrders.new() },
            { label: 'Bulk orders', href: routes.customOrders.newBulk() },
          ],
        },
        { title: 'Contact and social', links: contacts },
      ]}
      legal={[
        { label: 'Privacy policy', href: routes.privacy() },
        { label: 'Terms and conditions', href: routes.terms() },
      ]}
      copyright={`© ${new Date().getFullYear()} Not a Thread. All rights reserved.`}
    />
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 41 ---
//             // These need an account, so a visitor signs in first.
//             { label: 'My orders', href: routes.auth.loginThen(routes.orders.list()) },
//             { label: 'Custom orders', href: routes.auth.loginThen(routes.customOrders.new()) },
//             { label: 'Bulk orders', href: routes.auth.loginThen(routes.customOrders.newBulk()) },
//             { label: 'Sign in', href: routes.auth.login() },
