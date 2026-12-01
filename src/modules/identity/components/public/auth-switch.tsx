import { routes } from '@nat/contracts/routes';
import Link from 'next/link';

export type AuthTab = 'sign-in' | 'register';

const TABS: { tab: AuthTab; label: string; href: string }[] = [
  { tab: 'sign-in', label: 'Sign in', href: routes.auth.login() },
  { tab: 'register', label: 'Create account', href: routes.auth.register() },
];

/** The Sign in / Create account switch at the top of the panel. `next` stays with the visitor. */
export function AuthSwitch({ current, next }: { current: AuthTab; next?: string | null }) {
  const query = next ? `?${new URLSearchParams({ next })}` : '';

  return (
    <nav aria-label="Account access" className="rounded-full border border-border bg-surface p-1">
      <ul className="grid grid-cols-2">
        {TABS.map(({ tab, label, href }) => (
          <li key={tab}>
            <Link
              href={`${href}${query}`}
              aria-current={tab === current ? 'page' : undefined}
              className="flex min-h-11 items-center justify-center rounded-full px-3 text-center text-sm font-semibold transition-colors hover:text-hero-peach aria-[current]:bg-gradient-to-r aria-[current]:from-hero-sand aria-[current]:to-hero-peach aria-[current]:text-hero-black"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
