import type { SiteSettings } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { Container } from '@/shared/ui/container';
import type { NavLink } from './nav-links';
import { Wordmark } from './wordmark';

function FooterColumn({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <nav aria-label={title}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{title}</p>
      <ul className="mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex min-h-11 min-w-11 items-center text-sm text-text-inverse/80 hover:text-gold">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter({ settings, collectionLinks }: { settings: SiteSettings; collectionLinks: NavLink[] }) {
  return (
    <footer className="on-dark bg-night text-text-inverse">
      <Container className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Wordmark className="h-24" sizes="11rem" />
          <p className="mt-3 max-w-xs text-sm text-text-inverse/80">
            Handcrafted, custom made, unique creations. Made in {settings.serviceAreas.join(' and ')}, delivered worldwide.
          </p>
        </div>
        <FooterColumn title="Collections" links={collectionLinks} />
        <FooterColumn
          title="Order"
          links={[
            { label: 'Custom order', href: routes.customOrders.new() },
            { label: 'Bulk order', href: routes.customOrders.newBulk() },
            { label: 'Your cart', href: routes.guestCart() },
          ]}
        />
        <FooterColumn
          title="Help"
          links={[
            { label: 'Contact', href: routes.contact() },
            { label: 'Privacy', href: routes.privacy() },
            { label: 'Terms', href: routes.terms() },
            // Each of these appears once its detail is saved in the admin settings.
            ...(settings.whatsappE164 ? [{ label: 'WhatsApp us', href: whatsappLink(settings.whatsappE164, 'Hi Not a Thread, ') }] : []),
            ...(settings.phoneE164 ? [{ label: 'Call us', href: `tel:${settings.phoneE164}` }] : []),
            ...(settings.email ? [{ label: 'Email us', href: `mailto:${settings.email}` }] : []),
            ...(settings.instagramUrl ? [{ label: 'Instagram', href: settings.instagramUrl }] : []),
          ]}
        />
      </Container>
      <div className="border-t border-lavender/20">
        <Container className="py-5 text-xs text-text-inverse/70">
          © {new Date().getFullYear()} Not a Thread. All rights reserved.
        </Container>
      </div>
    </footer>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 37 ---
//           title="Your account"

// --- was at line 39 ---
//             { label: 'Sign in', href: routes.auth.login() },
//             { label: 'Create an account', href: routes.auth.register() },
