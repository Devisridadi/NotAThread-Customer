import { routes } from '@nat/contracts/routes';
import { ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/shared/ui/container';
import { HeaderShell } from './header-shell';
import { LandingBar } from './landing-bar';
import { MobileNav } from './mobile-nav';
import { PUBLIC_NAV, type NavLink } from './nav-links';
import { Wordmark } from './wordmark';

const ICON_LINK = 'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted';

/** `collectionLinks` fills the landing page's Collections menu; other layouts do not need it. */
export function SiteHeader({ collectionLinks = [] }: { collectionLinks?: NavLink[] }) {
  const mobileLinks = [...PUBLIC_NAV, { label: 'Sign in', href: routes.auth.login() }];

  const page = (
    <Container className="flex h-16 items-center justify-between gap-4">
      <Wordmark className="h-12" eager />
      <nav aria-label="Main" className="hidden lg:block">
        <ul className="flex items-center gap-8 text-sm font-medium">
          {PUBLIC_NAV.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-brand-hover hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-1">
        <Link href={routes.auth.login()} aria-label="Sign in" className={`${ICON_LINK} max-lg:hidden`}>
          <UserRound aria-hidden="true" className="size-5" />
        </Link>
        <Link href={routes.cart()} aria-label="Cart" className={ICON_LINK}>
          <ShoppingBag aria-hidden="true" className="size-5" />
        </Link>
        <MobileNav links={mobileLinks} />
      </div>
    </Container>
  );

  return <HeaderShell landing={<LandingBar collectionLinks={collectionLinks} />} page={page} />;
}
