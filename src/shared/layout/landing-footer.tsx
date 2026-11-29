import type { SiteSettings } from '@nat/contracts/content/landing';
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
      settings.whatsappE164,
      settings.whatsappE164 && `https://wa.me/${settings.whatsappE164.replace(/\D/g, '')}`,
    ),
    contact('Instagram', settings.instagramUrl && 'Instagram', settings.instagramUrl),
  ];

  return (
    <FuzzyCritterFooter
      wordmark="Not a Thread"
      logo={{ src: '/images/brand/logo.png', alt: 'Not a Thread', width: 1600, height: 903 }}
      tagline={`Handcrafted, custom made, unique creations. Delivering in ${settings.serviceAreas.join(' and ')}.`}
      columns={[
        { title: 'Collections', links: collectionLinks },
        {
          title: 'Support',
          links: [
            { label: 'Contact', href: routes.contact() },
            { label: 'My orders', href: routes.orders.list() },
            { label: 'Custom orders', href: routes.customOrders.new() },
            { label: 'Bulk orders', href: routes.customOrders.newBulk() },
            { label: 'Sign in', href: routes.auth.login() },
          ],
        },
        { title: 'Contact and social', links: contacts },
      ]}
      legal={[
        { label: 'Privacy policy', href: routes.privacy() },
        { label: 'Terms and conditions', href: routes.terms() },
      ]}
      copyright={`© ${new Date().getFullYear()} Not a Thread. All rights reserved.`}
      credit={
        // The licence of the rocket model asks for this credit (public/models/cosmonaut/license.txt).
        <>
          Rocket model:{' '}
          <a
            href="https://sketchfab.com/3d-models/cosmonaut-on-a-rocket-e93cbbdb9a2144fb9f63d062566f3e63"
            target="_blank"
            rel="noreferrer"
          >
            &ldquo;Cosmonaut on a rocket&rdquo; by Yury Misiyuk
          </a>
          , licensed under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
          . UFO model:{' '}
          <a
            href="https://sketchfab.com/3d-models/ufo-flying-saucer-spaceship-ovni-094ce2baf6ee40aa8f083b7d0fcf0a9f"
            target="_blank"
            rel="noreferrer"
          >
            &ldquo;UFO Flying Saucer Spaceship OVNI&rdquo; by BlackHawk0512
          </a>
        </>
      }
    />
  );
}
