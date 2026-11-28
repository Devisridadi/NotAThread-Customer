import type { SiteSettings } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import Image from 'next/image';
import Link from 'next/link';
import { SHELL } from '@/shared/ui/theme';
import type { NavLink } from './nav-links';
import { Wordmark } from './wordmark';

const LABEL = 'text-xs font-medium uppercase tracking-[0.22em] text-hero-peach';
const LINK = 'inline-flex min-h-11 min-w-11 items-center text-sm hover:text-hero-peach';

function Column({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <nav aria-label={title}>
      <p className={LABEL}>{title}</p>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface LandingFooterProps {
  settings: SiteSettings;
  collectionLinks: NavLink[];
  /** The planet horizon from the hero artwork. */
  horizon: FileRef;
}

/** The landing page's footer, under the planet horizon. */
export function LandingFooter({ settings, collectionLinks, horizon }: LandingFooterProps) {
  const contacts = [
    { label: 'Phone', value: settings.phoneE164, href: settings.phoneE164 && `tel:${settings.phoneE164}` },
    { label: 'Email', value: settings.email, href: settings.email && `mailto:${settings.email}` },
    {
      label: 'WhatsApp',
      value: settings.whatsappE164,
      href: settings.whatsappE164 && `https://wa.me/${settings.whatsappE164.replace(/\D/g, '')}`,
    },
    { label: 'Instagram', value: settings.instagramUrl && 'Instagram', href: settings.instagramUrl },
  ];

  return (
    <footer className="relative overflow-clip">
      <Image
        src={horizon.url}
        alt=""
        width={horizon.width ?? 1050}
        height={horizon.height ?? 466}
        unoptimized
        className="pointer-events-none absolute left-0 top-0 h-auto w-[56rem] max-w-full opacity-35 [mask-image:linear-gradient(to_bottom,black_45%,transparent)] lg:opacity-60"
      />
      {/* Shades the foot of the page so the small print reads clearly over the sky. */}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-hero-black/55 to-hero-black/90" />
      <div className={`relative grid gap-10 pt-32 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.2fr] ${SHELL}`}>
        <div className="space-y-4">
          <Wordmark className="h-28" sizes="13rem" />
          <p className="max-w-xs text-sm leading-relaxed text-hero-sand/90">
            Handcrafted, custom made, unique creations. Delivering in {settings.serviceAreas.join(' and ')}.
          </p>
        </div>
        <Column title="Collections" links={collectionLinks} />
        <Column
          title="Support"
          links={[
            { label: 'Contact', href: routes.contact() },
            { label: 'My orders', href: routes.orders.list() },
            { label: 'Custom orders', href: routes.customOrders.new() },
            { label: 'Bulk orders', href: routes.customOrders.newBulk() },
            { label: 'Sign in', href: routes.auth.login() },
          ]}
        />
        <div>
          <p className={LABEL}>Contact and social</p>
          <ul className="mt-2">
            {contacts.map(({ label, value, href }) => (
              <li key={label} className="text-sm">
                {value && href ? (
                  <a href={href} className={`${LINK} break-all`}>
                    {value}
                  </a>
                ) : (
                  <span className="inline-flex min-h-9 items-center text-hero-sand/90">{label}: to be added</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative mt-12 border-t border-hero-lavender/35">
        <div className={`flex flex-wrap items-center justify-between gap-x-6 py-4 text-sm ${SHELL}`}>
          <p className="flex min-h-11 items-center text-hero-sand/90">
            © {new Date().getFullYear()} Not a Thread. All rights reserved.
          </p>
          <p className="flex gap-7">
            <Link href={routes.privacy()} className={LINK}>
              Privacy policy
            </Link>
            <Link href={routes.terms()} className={LINK}>
              Terms and conditions
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
